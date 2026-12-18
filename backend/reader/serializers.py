from copy import copy

from django.contrib.auth.hashers import make_password
from django.core.exceptions import ValidationError
from rest_framework import serializers

from .models import Badge, Book, Bookmark, Chapter, Comment, LibraryEntry, Paragraph, ReadingHistory, User


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ['id', 'name']


class UserSerializer(serializers.ModelSerializer):
    badge_names = serializers.SlugRelatedField(
        source='badges', slug_field='name', many=True, read_only=True,
    )

    class Meta:
        model = User
        fields = [
            'id', 'username', 'name', 'email', 'avatar', 'avatar_color', 'badges', 'badge_names',
            'date_joined', 'hide_spoilers', 'recap', 'auto_scroll', 'voice', 'speed',
        ]
        read_only_fields = ['date_joined']

    def create(self, validated_data):
        validated_data['password'] = make_password(None)
        return super().create(validated_data)


class BookSerializer(serializers.ModelSerializer):
    chapter_count = serializers.IntegerField(read_only=True, default=0)
    comment_count = serializers.IntegerField(read_only=True, default=0)
    readers = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Book
        fields = [
            'id', 'title', 'author', 'description', 'topic', 'level', 'language',
            'year', 'pages', 'reading_hours', 'cover', 'cover_color', 'file',
            'audio_file', 'audio_type', 'rating', 'rating_count', 'chapter_count', 'readers', 'comment_count',
        ]


class BookSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = ['id', 'title', 'author', 'cover_color', 'audio_type']


class ChapterSerializer(serializers.ModelSerializer):
    book_detail = BookSummarySerializer(source='book', read_only=True)

    class Meta:
        model = Chapter
        fields = ['id', 'book', 'number', 'title', 'ai_recap', 'book_detail']

    def validate_book(self, book):
        if self.instance and self.instance.book_id != book.pk:
            if LibraryEntry.objects.filter(paragraph__chapter=self.instance).exists():
                raise serializers.ValidationError('В этой главе сохранено место чтения другой книги.')
        return book


class ParagraphSerializer(serializers.ModelSerializer):
    class Meta:
        model = Paragraph
        fields = ['id', 'chapter', 'order', 'type', 'text']

    def validate_chapter(self, chapter):
        if self.instance and self.instance.chapter_id != chapter.pk:
            if self.instance.reading_positions.exclude(book=chapter.book_id).exists():
                raise serializers.ValidationError('На этот абзац ссылается место чтения другой книги.')
        return chapter


class ModelValidationSerializer(serializers.ModelSerializer):
    def validate(self, attrs):
        instance = copy(self.instance) if self.instance else self.Meta.model()
        for field, value in attrs.items():
            setattr(instance, field, value)
        try:
            instance.clean()
        except ValidationError as error:
            details = error.message_dict if hasattr(error, 'message_dict') else error.messages
            raise serializers.ValidationError(details)
        return attrs


class CommentSerializer(ModelValidationSerializer):
    user_color = serializers.CharField(source='user.avatar_color', read_only=True)
    paragraph_detail = ParagraphSerializer(source='paragraph', read_only=True)
    book_detail = BookSummarySerializer(source='paragraph.chapter.book', read_only=True)
    user_name = serializers.CharField(source='user', read_only=True)
    reply_to_name = serializers.CharField(source='reply_to.user', read_only=True, default=None)
    book = serializers.IntegerField(source='paragraph.chapter.book_id', read_only=True)

    class Meta:
        model = Comment
        fields = [
            'id', 'user', 'user_name', 'user_color', 'paragraph_detail', 'book_detail', 'paragraph', 'book', 'parent', 'reply_to',
            'reply_to_name', 'text', 'is_spoiler', 'is_question', 'votes',
            'moderation', 'created_at', 'updated_at',
        ]

    def validate(self, attrs):
        attrs = super().validate(attrs)
        if self.instance:
            target = attrs.get('reply_to')
            if target and target.pk != self.instance.reply_to_id:
                if (target.created_at, target.pk) > (self.instance.created_at, self.instance.pk):
                    raise serializers.ValidationError({'reply_to': 'Выберите более ранний комментарий.'})
            if 'parent' in attrs and attrs['parent'] != self.instance.parent:
                if self.instance.direct_replies.exists():
                    raise serializers.ValidationError({'parent': 'На комментарий ссылаются ответы в этой ветке.'})
        return attrs


class LibraryEntrySerializer(ModelValidationSerializer):
    book_detail = BookSerializer(source='book', read_only=True)
    chapter_detail = serializers.SerializerMethodField()

    def get_chapter_detail(self, entry):
        chapter = entry.paragraph.chapter if entry.paragraph_id else entry.book.chapters.first()
        return ChapterSerializer(chapter).data if chapter else None

    chapter = serializers.IntegerField(source='paragraph.chapter_id', read_only=True, default=None)

    class Meta:
        model = LibraryEntry
        fields = ['id', 'user', 'book', 'paragraph', 'chapter', 'book_detail', 'chapter_detail', 'percent', 'status', 'updated_at']


class ReadingHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ReadingHistory
        fields = ['id', 'user', 'date', 'minutes']


class BookmarkSerializer(serializers.ModelSerializer):
    paragraph_detail = ParagraphSerializer(source='paragraph', read_only=True)
    chapter_detail = ChapterSerializer(source='paragraph.chapter', read_only=True)
    book_detail = BookSummarySerializer(source='paragraph.chapter.book', read_only=True)
    book = serializers.IntegerField(source='paragraph.chapter.book_id', read_only=True)
    chapter = serializers.IntegerField(source='paragraph.chapter_id', read_only=True)

    class Meta:
        model = Bookmark
        fields = ['id', 'user', 'paragraph', 'book', 'chapter', 'created_at',
                  'paragraph_detail', 'chapter_detail', 'book_detail']
