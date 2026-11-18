from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Badge, Book, Bookmark, Chapter, Comment, LibraryEntry, Paragraph, ReadingHistory, User


@admin.register(User)
class ReaderUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('Профиль', {'fields': ('name', 'avatar', 'avatar_color', 'badges')}),
        ('Чтение', {'fields': ('hide_spoilers', 'recap', 'auto_scroll', 'voice', 'speed')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Профиль', {'fields': ('name', 'email')}),
    )
    list_display = ('username', 'name', 'email', 'is_staff')
    search_fields = ('username', 'name', 'email')


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'topic', 'year')
    search_fields = ('title', 'author')
    list_filter = ('topic', 'language')


@admin.register(Chapter)
class ChapterAdmin(admin.ModelAdmin):
    list_display = ('title', 'book', 'number')
    list_filter = ('book',)


@admin.register(Paragraph)
class ParagraphAdmin(admin.ModelAdmin):
    list_display = ('id', 'chapter', 'order', 'type')
    list_filter = ('type', 'chapter__book')
    search_fields = ('text',)


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'paragraph', 'parent', 'reply_to', 'is_spoiler')
    list_filter = ('is_spoiler', 'is_question')
    search_fields = ('text', 'user__name')
    raw_id_fields = ('paragraph', 'parent', 'reply_to')


admin.site.register([Badge, LibraryEntry, ReadingHistory, Bookmark])
