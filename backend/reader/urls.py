from django.urls import path
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.reverse import reverse

from . import views


@api_view(['GET'])
def api_index(request):
    return Response({
        name: reverse(f'{name}-list', request=request)
        for name in resources
    })


resources = {
    'users': (views.UserList, views.UserDetail),
    'badges': (views.BadgeList, views.BadgeDetail),
    'books': (views.BookList, views.BookDetail),
    'chapters': (views.ChapterList, views.ChapterDetail),
    'paragraphs': (views.ParagraphList, views.ParagraphDetail),
    'comments': (views.CommentList, views.CommentDetail),
    'library': (views.LibraryEntryList, views.LibraryEntryDetail),
    'history': (views.ReadingHistoryList, views.ReadingHistoryDetail),
    'bookmarks': (views.BookmarkList, views.BookmarkDetail),
}

urlpatterns = [path('', api_index, name='api-index')]
for name, (list_view, detail_view) in resources.items():
    urlpatterns += [
        path(f'{name}/', list_view.as_view(), name=f'{name}-list'),
        path(f'{name}/<int:pk>/', detail_view.as_view(), name=f'{name}-detail'),
    ]
