from io import BytesIO
from tempfile import TemporaryDirectory

from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from .models import Book, Chapter, Comment, LibraryEntry, Paragraph, User


class ReaderAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='reader', email='reader@example.com', name='Читатель')
        self.book = Book.objects.create(title='Математика', author='Автор', topic='Математика')
        self.chapter = Chapter.objects.create(book=self.book, number=1, title='Ряды')
        self.paragraph = Paragraph.objects.create(chapter=self.chapter, order=1, text='Первый абзац')
        self.next_paragraph = Paragraph.objects.create(chapter=self.chapter, order=3, text='Следующий абзац')

    def test_all_resources_support_crud_without_login(self):
        examples = [
            ('users', {'username': 'anna', 'email': 'anna@example.com'}, {'name': 'Анна'}),
            ('badges', {'name': 'Читатель'}, {'name': 'Эксперт'}),
            ('books', {'title': 'Книга', 'author': 'Автор'}, {'title': 'Новая книга'}),
            ('chapters', {'book': self.book.pk, 'number': 2, 'title': 'Глава'}, {'title': 'Новая глава'}),
            ('paragraphs', {'chapter': self.chapter.pk, 'order': 2, 'text': 'Текст'}, {'text': 'Новый текст'}),
            ('comments', {'user': self.user.pk, 'paragraph': self.paragraph.pk, 'text': 'Вопрос'}, {'is_spoiler': True}),
            ('library', {'user': self.user.pk, 'book': self.book.pk}, {'paragraph': self.paragraph.pk, 'percent': 67}),
            ('history', {'user': self.user.pk, 'date': '2026-11-16', 'minutes': 5}, {'minutes': 15}),
            ('bookmarks', {'user': self.user.pk, 'paragraph': self.paragraph.pk}, {'paragraph': self.next_paragraph.pk}),
        ]
        for resource, data, changes in examples:
            with self.subTest(resource=resource):
                url = f'/api/{resource}/'
                created = self.client.post(url, data, format='json')
                self.assertEqual(created.status_code, 201, created.data)
                detail = f"{url}{created.data['id']}/"
                self.assertEqual(self.client.get(detail).status_code, 200)
                self.assertIn(created.data['id'], [row['id'] for row in self.client.get(url).data])
                updated = self.client.put(detail, {**data, **changes}, format='json')
                self.assertEqual(updated.status_code, 200, updated.data)
                patched = self.client.patch(detail, changes, format='json')
                self.assertEqual(patched.status_code, 200, patched.data)
                for key, value in changes.items():
                    self.assertEqual(patched.data[key], value)
                self.assertEqual(self.client.delete(detail).status_code, 204)
                self.assertEqual(self.client.get(detail).status_code, 404)

    def test_user_api_does_not_expose_or_set_credentials_and_permissions(self):
        response = self.client.post('/api/users/', {
            'username': 'new_reader', 'email': 'new@example.com',
            'password': 'example-password', 'is_superuser': True, 'is_staff': True,
        }, format='json')
        self.assertEqual(response.status_code, 201)
        user = User.objects.get(pk=response.data['id'])
        self.assertFalse(user.has_usable_password())
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)
        self.assertNotIn('password', response.data)
        self.assertNotIn('is_superuser', response.data)
        admin = User.objects.create_superuser('admin', 'admin@example.com', 'test-password')
        self.assertNotIn(admin.pk, [row['id'] for row in self.client.get('/api/users/').data])
        self.assertEqual(self.client.delete(f'/api/users/{admin.pk}/').status_code, 404)

    def test_reading_position_and_unique_records(self):
        data = {
            'user': self.user.pk, 'book': self.book.pk,
            'paragraph': self.next_paragraph.pk, 'percent': 67,
        }
        self.assertEqual(self.client.post('/api/library/', data, format='json').status_code, 201)
        saved = self.client.get('/api/library/', {'user': self.user.pk, 'book': self.book.pk}).data[0]
        self.assertEqual(saved['paragraph'], self.next_paragraph.pk)
        self.assertEqual(saved['chapter'], self.chapter.pk)
        self.assertEqual(saved['percent'], 67)
        self.assertEqual(self.client.post('/api/library/', data, format='json').status_code, 400)
        other_book = Book.objects.create(title='Другая книга', author='Автор')
        invalid = self.client.patch(f"/api/library/{saved['id']}/", {'book': other_book.pk}, format='json')
        self.assertEqual(invalid.status_code, 400)
        self.assertIn('paragraph', invalid.data)
        other_chapter = Chapter.objects.create(book=other_book, number=2, title='Глава')
        move_chapter = self.client.patch(f'/api/chapters/{self.chapter.pk}/', {'book': other_book.pk}, format='json')
        self.assertEqual(move_chapter.status_code, 400)
        move_paragraph = self.client.patch(f'/api/paragraphs/{self.next_paragraph.pk}/', {'chapter': other_chapter.pk}, format='json')
        self.assertEqual(move_paragraph.status_code, 400)
        self.next_paragraph.delete()
        self.assertIsNone(LibraryEntry.objects.get(pk=saved['id']).paragraph_id)

        examples = [
            ('chapters', {'book': self.book.pk, 'number': 2, 'title': 'Глава'}),
            ('paragraphs', {'chapter': self.chapter.pk, 'order': 2, 'text': 'Текст'}),
            ('history', {'user': self.user.pk, 'date': '2026-11-16', 'minutes': 1}),
            ('bookmarks', {'user': self.user.pk, 'paragraph': self.paragraph.pk}),
        ]
        for resource, payload in examples:
            with self.subTest(resource=resource):
                self.assertEqual(self.client.post(f'/api/{resource}/', payload, format='json').status_code, 201)
                self.assertEqual(self.client.post(f'/api/{resource}/', payload, format='json').status_code, 400)

    def test_replies_reference_exact_comment_and_survive_target_deletion(self):
        root = Comment.objects.create(user=self.user, paragraph=self.paragraph, text='Вопрос')
        first = Comment.objects.create(user=self.user, paragraph=self.paragraph, parent=root, reply_to=root, text='Ответ')
        response = self.client.post('/api/comments/', {
            'user': self.user.pk, 'paragraph': self.paragraph.pk,
            'parent': root.pk, 'reply_to': first.pk, 'text': 'Ответ на ответ',
        }, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data['reply_to'], first.pk)
        self.assertEqual(response.data['reply_to_name'], 'Читатель')
        detail = f"/api/comments/{response.data['id']}/"
        invalid = self.client.patch(detail, {'paragraph': self.next_paragraph.pk}, format='json')
        self.assertEqual(invalid.status_code, 400)
        invalid = self.client.patch(detail, {'reply_to': response.data['id']}, format='json')
        self.assertEqual(invalid.status_code, 400)
        invalid = self.client.patch(f'/api/comments/{root.pk}/', {'paragraph': self.next_paragraph.pk}, format='json')
        self.assertEqual(invalid.status_code, 400)
        other_root = Comment.objects.create(user=self.user, paragraph=self.paragraph, text='Другая ветка')
        first_url = f'/api/comments/{first.pk}/'
        invalid = self.client.patch(first_url, {'parent': other_root.pk, 'reply_to': None}, format='json')
        self.assertEqual(invalid.status_code, 400)
        invalid = self.client.patch(first_url, {'reply_to': response.data['id']}, format='json')
        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(self.client.delete(f'/api/comments/{first.pk}/').status_code, 204)
        self.assertIsNone(self.client.get(detail).data['reply_to'])
        self.assertEqual(self.client.get(detail).data['parent'], root.pk)
        self.assertEqual(self.client.delete(f'/api/comments/{root.pk}/').status_code, 204)
        self.assertEqual(self.client.get(detail).status_code, 404)

    def test_catalog_filters_sorting_and_invalid_foreign_keys(self):
        other = Book.objects.create(title='Программирование', author='Другой автор', topic='Программирование')
        result = self.client.get('/api/books/', {'search': 'программирование', 'topic': 'Программирование'}).data
        self.assertEqual([row['id'] for row in result], [other.pk])
        self.assertEqual(self.client.get('/api/books/', {'search': '.'}).data, [])
        result = self.client.get('/api/paragraphs/', {'chapter': self.chapter.pk, 'ordering': '-order'}).data
        self.assertEqual([row['id'] for row in result], [self.next_paragraph.pk, self.paragraph.pk])
        self.assertEqual(self.client.get('/api/books/999999/').status_code, 404)
        invalid = self.client.post('/api/comments/', {'user': self.user.pk, 'paragraph': 999999, 'text': 'Текст'}, format='json')
        self.assertEqual(invalid.status_code, 400)
        self.assertIn('paragraph', invalid.data)

    def test_file_upload(self):
        with TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            file = SimpleUploadedFile('example.txt', 'Текст книги'.encode(), content_type='text/plain')
            buffer = BytesIO()
            Image.new('RGB', (2, 2)).save(buffer, format='PNG')
            cover = SimpleUploadedFile('cover.png', buffer.getvalue(), content_type='image/png')
            response = self.client.post('/api/books/', {
                'title': 'Пример', 'author': 'Автор', 'file': file, 'cover': cover,
            }, format='multipart')
            self.assertEqual(response.status_code, 201, response.data)
            with Book.objects.get(pk=response.data['id']).file.open('rb') as saved:
                self.assertEqual(saved.read(), 'Текст книги'.encode())
            self.assertIn('/media/books/', response.data['file'])
            self.assertIn('/media/covers/', response.data['cover'])
