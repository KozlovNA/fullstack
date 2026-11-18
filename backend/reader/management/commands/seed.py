import json

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from reader.models import Badge, Book, Bookmark, Chapter, Comment, LibraryEntry, Paragraph, ReadingHistory, User


class Command(BaseCommand):
    help = 'Загрузить примеры из frontend/db.seed.json в пустую базу Django.'

    @transaction.atomic
    def handle(self, *args, **options):
        if User.objects.exists() or Book.objects.exists() or Badge.objects.exists():
            raise CommandError('База уже содержит данные. Команда seed предназначена для первого запуска.')

        frontend = settings.BASE_DIR.parent / 'frontend'
        data = json.loads((frontend / 'db.seed.json').read_text(encoding='utf-8'))

        for item in data['users']:
            preferences = item.get('settings', {})
            user = User.objects.create_user(
                id=item['id'], username=item.get('handle', f"reader{item['id']}"),
                email=item.get('email', f"reader{item['id']}@example.com"),
                name=item['name'], avatar_color=item['avatarColor'],
                date_joined=f"{item.get('joinedAt', timezone.localdate().isoformat())}T00:00:00+03:00",
                hide_spoilers=preferences.get('hideSpoilers', True),
                recap=preferences.get('recap', True),
                auto_scroll=preferences.get('autoScroll', False),
                voice=preferences.get('voice', ''), speed=preferences.get('speed', 1),
            )
            for name in item.get('badges', []):
                badge, _ = Badge.objects.get_or_create(name=name)
                user.badges.add(badge)

        for item in data['books']:
            book = Book.objects.create(
                id=item['id'], title=item['title'], author=item['author'],
                description=item['description'], topic=item['topic'], level=item['level'],
                language=item['language'], year=item['year'], pages=item['pages'],
                reading_hours=item['readingHours'], cover_color=item['coverColor'],
                audio_type=item['audioType'] or '', rating=item['rating'],
                rating_count=item['ratingCount'],
            )
            path = frontend / 'public' / item['fileUrl'].lstrip('/')
            with path.open('rb') as source:
                book.file.save(path.name, File(source))

        for item in data['chapters']:
            Chapter.objects.create(
                id=item['id'], book_id=item['bookId'], number=item['number'],
                title=item['title'], ai_recap=item['aiRecap'],
            )

        for item in data['paragraphs']:
            Paragraph.objects.create(
                id=item['id'], chapter_id=item['chapterId'], order=item['order'],
                type=item['type'], text=item['text'],
            )

        for item in data['comments']:
            text = item['text']
            if item.get('replyToName'):
                text = text.removeprefix(f"{item['replyToName']}, ")
            Comment.objects.create(
                id=item['id'], user_id=item['userId'], paragraph_id=item['paragraphId'],
                text=text, is_spoiler=item['isSpoiler'], is_question=item['isQuestion'],
                votes=item['votes'], moderation=item['moderation'] or '',
            )
        for item in data['comments']:
            Comment.objects.filter(pk=item['id']).update(
                parent_id=item['parentId'], reply_to_id=item.get('replyToId'),
                created_at=item['createdAt'], updated_at=item['createdAt'],
            )

        for item in data['library']:
            LibraryEntry.objects.create(
                id=item['id'], user_id=item['userId'], book_id=item['bookId'],
                paragraph_id=item['paragraphId'], percent=item['percent'], status=item['status'],
            )
            LibraryEntry.objects.filter(pk=item['id']).update(updated_at=item['updatedAt'])

        for item in data['history']:
            ReadingHistory.objects.create(
                id=item['id'], user_id=item['userId'], date=item['date'], minutes=item['minutes'],
            )

        for item in data['bookmarks']:
            Bookmark.objects.create(
                id=item['id'], user_id=item['userId'], paragraph_id=item['paragraphId'],
            )
            Bookmark.objects.filter(pk=item['id']).update(created_at=item['createdAt'])

        self.stdout.write(self.style.SUCCESS('Примеры загружены. Проверить данные можно в админке.'))
