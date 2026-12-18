from django.db.models import Count, Prefetch
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView

from .models import Badge, Book, Bookmark, Chapter, Comment, LibraryEntry, Paragraph, ReadingHistory, User
from .serializers import (
    BadgeSerializer, BookSerializer, BookmarkSerializer, ChapterSerializer,
    CommentSerializer, LibraryEntrySerializer, ParagraphSerializer,
    ReadingHistorySerializer, UserSerializer,
)


class UserList(ListCreateAPIView):
    queryset = User.objects.filter(is_staff=False, is_superuser=False).prefetch_related('badges').order_by('id')
    serializer_class = UserSerializer
    search_fields = ['username', 'name']
    ordering_fields = ['id', 'username', 'date_joined']


class UserDetail(RetrieveUpdateDestroyAPIView):
    queryset = UserList.queryset
    serializer_class = UserSerializer


class BadgeList(ListCreateAPIView):
    queryset = Badge.objects.order_by('name')
    serializer_class = BadgeSerializer
    search_fields = ['name']
    ordering_fields = ['id', 'name']


class BadgeDetail(RetrieveUpdateDestroyAPIView):
    queryset = BadgeList.queryset
    serializer_class = BadgeSerializer


class BookList(ListCreateAPIView):
    queryset = Book.objects.annotate(
        chapter_count=Count('chapters', distinct=True),
        comment_count=Count('chapters__paragraphs__comments', distinct=True),
        readers=Count('library_entries', distinct=True),
    ).order_by('id')
    serializer_class = BookSerializer
    filterset_fields = ['topic', 'level', 'language', 'audio_type']
    search_fields = ['title', 'author', 'topic', 'description']
    ordering_fields = ['id', 'title', 'year', 'rating']


class BookDetail(RetrieveUpdateDestroyAPIView):
    queryset = BookList.queryset
    serializer_class = BookSerializer


class ChapterList(ListCreateAPIView):
    queryset = Chapter.objects.select_related('book')
    serializer_class = ChapterSerializer
    filterset_fields = ['book']
    ordering_fields = ['number', 'id']


class ChapterDetail(RetrieveUpdateDestroyAPIView):
    queryset = ChapterList.queryset
    serializer_class = ChapterSerializer


class ParagraphList(ListCreateAPIView):
    queryset = Paragraph.objects.all()
    serializer_class = ParagraphSerializer
    filterset_fields = ['chapter', 'type']
    ordering_fields = ['order', 'id']


class ParagraphDetail(RetrieveUpdateDestroyAPIView):
    queryset = ParagraphList.queryset
    serializer_class = ParagraphSerializer


class CommentList(ListCreateAPIView):
    queryset = Comment.objects.select_related('user', 'paragraph__chapter', 'reply_to__user')
    serializer_class = CommentSerializer
    filterset_fields = ['user', 'paragraph', 'paragraph__chapter__book', 'parent', 'reply_to', 'is_spoiler', 'is_question']
    search_fields = ['text']
    ordering_fields = ['created_at', 'votes', 'id']


class CommentDetail(RetrieveUpdateDestroyAPIView):
    queryset = CommentList.queryset
    serializer_class = CommentSerializer


class LibraryEntryList(ListCreateAPIView):
    queryset = LibraryEntry.objects.select_related('paragraph__chapter__book').prefetch_related(
        Prefetch('book', queryset=BookList.queryset),
    )
    serializer_class = LibraryEntrySerializer
    filterset_fields = ['user', 'book', 'status']
    ordering_fields = ['updated_at', 'percent', 'id']


class LibraryEntryDetail(RetrieveUpdateDestroyAPIView):
    queryset = LibraryEntryList.queryset
    serializer_class = LibraryEntrySerializer


class ReadingHistoryList(ListCreateAPIView):
    queryset = ReadingHistory.objects.all()
    serializer_class = ReadingHistorySerializer
    filterset_fields = ['user', 'date']
    ordering_fields = ['date', 'minutes', 'id']


class ReadingHistoryDetail(RetrieveUpdateDestroyAPIView):
    queryset = ReadingHistoryList.queryset
    serializer_class = ReadingHistorySerializer


class BookmarkList(ListCreateAPIView):
    queryset = Bookmark.objects.select_related('paragraph__chapter')
    serializer_class = BookmarkSerializer
    filterset_fields = ['user', 'paragraph', 'paragraph__chapter__book']
    ordering_fields = ['created_at', 'id']


class BookmarkDetail(RetrieveUpdateDestroyAPIView):
    queryset = BookmarkList.queryset
    serializer_class = BookmarkSerializer
