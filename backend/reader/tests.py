from io import StringIO
from tempfile import TemporaryDirectory

from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings

from .models import Book, Chapter, Comment, LibraryEntry, Paragraph, User


class ReaderModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='reader', email='reader@example.com', name='Читатель')
        self.book = Book.objects.create(title='Математика', author='Автор')
        self.chapter = Chapter.objects.create(book=self.book, number=1, title='Ряды')
        self.paragraph = Paragraph.objects.create(chapter=self.chapter, order=1, text='Абзац')

    def test_reading_position_and_unique_book(self):
        entry = LibraryEntry.objects.create(
            user=self.user, book=self.book, paragraph=self.paragraph, percent=67,
        )
        entry.refresh_from_db()
        self.assertEqual(entry.paragraph_id, self.paragraph.pk)
        self.assertEqual(entry.percent, 67)
        duplicate = LibraryEntry(user=self.user, book=self.book)
        with self.assertRaises(ValidationError):
            duplicate.full_clean()
        self.paragraph.delete()
        entry.refresh_from_db()
        self.assertIsNone(entry.paragraph_id)

    def test_reading_position_must_belong_to_book(self):
        other_book = Book.objects.create(title='Другая книга', author='Автор')
        entry = LibraryEntry(user=self.user, book=other_book, paragraph=self.paragraph)
        with self.assertRaises(ValidationError):
            entry.full_clean()

    def test_deleting_reply_keeps_thread_and_deleting_root_removes_thread(self):
        root = Comment.objects.create(user=self.user, paragraph=self.paragraph, text='Вопрос')
        first = Comment.objects.create(
            user=self.user, paragraph=self.paragraph, parent=root, reply_to=root, text='Ответ',
        )
        reply = Comment.objects.create(
            user=self.user, paragraph=self.paragraph, parent=root, reply_to=first, text='Ответ на ответ',
        )
        reply.full_clean()
        first.delete()
        reply.refresh_from_db()
        self.assertIsNone(reply.reply_to_id)
        self.assertEqual(reply.parent_id, root.pk)
        root.delete()
        self.assertFalse(Comment.objects.filter(pk=reply.pk).exists())


class SeedTests(TestCase):
    def test_seed_loads_existing_books_and_keeps_data_on_repeat(self):
        with TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            call_command('seed', stdout=StringIO())
            self.assertEqual(Book.objects.count(), 11)
            self.assertEqual(Chapter.objects.count(), 80)
            self.assertEqual(Paragraph.objects.count(), 532)
            self.assertEqual(Comment.objects.count(), 17)
            self.assertEqual(Comment.objects.get(pk=3).reply_to_id, 2)
            self.assertEqual(Book.objects.get(pk=11).chapters.count(), 2)
            for model in [Comment, LibraryEntry]:
                for instance in model.objects.all():
                    instance.full_clean()
            with self.assertRaises(CommandError):
                call_command('seed', stdout=StringIO())
            self.assertEqual(Book.objects.count(), 11)
