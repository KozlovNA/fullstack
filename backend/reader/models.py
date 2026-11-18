from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Badge(models.Model):
    name = models.CharField('Название', max_length=150, unique=True)

    class Meta:
        verbose_name = 'Значок'
        verbose_name_plural = 'Значки'

    def __str__(self):
        return self.name


class User(AbstractUser):
    name = models.CharField('Имя в профиле', max_length=150, blank=True)
    email = models.EmailField('Email', unique=True)
    avatar = models.ImageField('Аватар', upload_to='avatars/', blank=True)
    avatar_color = models.CharField('Цвет аватара', max_length=7, default='#3B3A5A')
    badges = models.ManyToManyField(Badge, verbose_name='Значки', blank=True)
    hide_spoilers = models.BooleanField('Скрывать спойлеры', default=True)
    recap = models.BooleanField('Показывать пересказ', default=True)
    auto_scroll = models.BooleanField('Прокрутка при озвучке', default=False)
    voice = models.CharField('Голос', max_length=100, blank=True)
    speed = models.FloatField(
        'Скорость озвучки', default=1,
        validators=[MinValueValidator(0.5), MaxValueValidator(2)],
    )

    def __str__(self):
        return self.name or self.username


class Book(models.Model):
    title = models.CharField('Название', max_length=255)
    author = models.CharField('Автор', max_length=255)
    description = models.TextField('Описание', blank=True)
    topic = models.CharField('Тема', max_length=100, blank=True)
    level = models.CharField('Уровень', max_length=50, blank=True)
    language = models.CharField('Язык', max_length=50, default='Русский')
    year = models.PositiveSmallIntegerField('Год', null=True, blank=True)
    pages = models.PositiveIntegerField('Страниц', default=0)
    reading_hours = models.FloatField(
        'Время чтения в часах', default=0, validators=[MinValueValidator(0)],
    )
    cover = models.ImageField('Обложка', upload_to='covers/', blank=True)
    cover_color = models.CharField('Цвет обложки', max_length=7, default='#4d6086')
    file = models.FileField('Файл книги', upload_to='books/', blank=True)
    audio_file = models.FileField('Аудиокнига', upload_to='audio/', blank=True)
    audio_type = models.CharField(
        'Тип озвучки', max_length=10, blank=True,
        choices=[('', 'Нет'), ('ai', 'AI-диктор'), ('audio', 'Аудиокнига')],
    )
    rating = models.FloatField(
        'Рейтинг', default=0,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    rating_count = models.PositiveIntegerField('Количество оценок', default=0)

    class Meta:
        verbose_name = 'Книга'
        verbose_name_plural = 'Книги'
        ordering = ['id']

    def __str__(self):
        return self.title


class Chapter(models.Model):
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='chapters')
    number = models.PositiveIntegerField('Номер', validators=[MinValueValidator(1)])
    title = models.CharField('Название', max_length=255)
    ai_recap = models.TextField('Пересказ', blank=True)

    class Meta:
        verbose_name = 'Глава'
        verbose_name_plural = 'Главы'
        ordering = ['book', 'number']
        constraints = [
            models.UniqueConstraint(fields=['book', 'number'], name='unique_book_chapter'),
        ]

    def __str__(self):
        return f'{self.book}: {self.number}. {self.title}'


class Paragraph(models.Model):
    chapter = models.ForeignKey(Chapter, on_delete=models.CASCADE, related_name='paragraphs')
    order = models.PositiveIntegerField('Порядок', validators=[MinValueValidator(1)])
    type = models.CharField(
        'Тип', max_length=10, default='text',
        choices=[('text', 'Текст'), ('code', 'Код'), ('math', 'Формула')],
    )
    text = models.TextField('Текст')

    class Meta:
        verbose_name = 'Абзац'
        verbose_name_plural = 'Абзацы'
        ordering = ['chapter', 'order']
        constraints = [
            models.UniqueConstraint(fields=['chapter', 'order'], name='unique_chapter_paragraph'),
        ]

    def __str__(self):
        return f'{self.chapter}: абзац {self.order}'


class Comment(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='comments')
    paragraph = models.ForeignKey(Paragraph, on_delete=models.CASCADE, related_name='comments')
    parent = models.ForeignKey(
        'self', verbose_name='Начало ветки', on_delete=models.CASCADE,
        null=True, blank=True, related_name='replies',
    )
    reply_to = models.ForeignKey(
        'self', verbose_name='Ответ на комментарий', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='direct_replies',
    )
    text = models.TextField('Текст')
    is_spoiler = models.BooleanField('Спойлер', default=False)
    is_question = models.BooleanField('Вопрос', default=False)
    votes = models.IntegerField('Голоса', default=0)
    moderation = models.CharField('Причина скрытия', max_length=255, blank=True)
    created_at = models.DateTimeField('Создан', auto_now_add=True)
    updated_at = models.DateTimeField('Изменен', auto_now=True)

    class Meta:
        verbose_name = 'Комментарий'
        verbose_name_plural = 'Комментарии'
        ordering = ['created_at', 'id']

    def clean(self):
        parent = Comment.objects.filter(pk=self.parent_id).first()
        reply_to = Comment.objects.filter(pk=self.reply_to_id).first()
        if parent and (
            parent.pk == self.pk or parent.parent_id is not None
            or parent.paragraph_id != self.paragraph_id
        ):
            raise ValidationError({'parent': 'Выберите начало ветки этого абзаца.'})
        if reply_to and (
            reply_to.pk == self.pk or reply_to.paragraph_id != self.paragraph_id
            or (reply_to.parent_id or reply_to.pk) != self.parent_id
        ):
            raise ValidationError({'reply_to': 'Выберите комментарий из этой ветки.'})
        if self.pk and Comment.objects.filter(parent=self).exists():
            if self.parent_id or Comment.objects.filter(parent=self).exclude(paragraph_id=self.paragraph_id).exists():
                raise ValidationError('Нельзя переносить ветку с ответами в другой абзац или ветку.')

    def __str__(self):
        return f'{self.user}: {self.text[:60]}'


class LibraryEntry(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='library')
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='library_entries')
    paragraph = models.ForeignKey(
        Paragraph, verbose_name='Место чтения', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='reading_positions',
    )
    percent = models.PositiveSmallIntegerField('Прогресс', default=0, validators=[MaxValueValidator(100)])
    status = models.CharField(
        'Статус', max_length=10, default='reading',
        choices=[('reading', 'Читаю'), ('finished', 'Прочитано')],
    )
    updated_at = models.DateTimeField('Обновлено', auto_now=True)

    class Meta:
        verbose_name = 'Книга в библиотеке'
        verbose_name_plural = 'Библиотека'
        ordering = ['-updated_at']
        constraints = [
            models.UniqueConstraint(fields=['user', 'book'], name='unique_user_book'),
        ]

    def clean(self):
        paragraph = Paragraph.objects.filter(pk=self.paragraph_id).select_related('chapter').first()
        if paragraph and paragraph.chapter.book_id != self.book_id:
            raise ValidationError({'paragraph': 'Абзац должен принадлежать выбранной книге.'})

    def __str__(self):
        return f'{self.user}: {self.book}'


class ReadingHistory(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='history')
    date = models.DateField('Дата')
    minutes = models.PositiveIntegerField('Минуты чтения', default=0)

    class Meta:
        verbose_name = 'Запись истории чтения'
        verbose_name_plural = 'История чтения'
        ordering = ['-date']
        constraints = [
            models.UniqueConstraint(fields=['user', 'date'], name='unique_user_reading_date'),
        ]

    def __str__(self):
        return f'{self.user}: {self.date}'


class Bookmark(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookmarks')
    paragraph = models.ForeignKey(Paragraph, on_delete=models.CASCADE, related_name='bookmarks')
    created_at = models.DateTimeField('Создана', auto_now_add=True)

    class Meta:
        verbose_name = 'Закладка'
        verbose_name_plural = 'Закладки'
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(fields=['user', 'paragraph'], name='unique_user_bookmark'),
        ]

    def __str__(self):
        return f'{self.user}: {self.paragraph}'
