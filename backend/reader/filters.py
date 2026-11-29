from re import escape

from rest_framework.filters import SearchFilter


class TextSearchFilter(SearchFilter):
    # В SQLite обычный LIKE учитывает регистр кириллицы.
    default_lookup = 'iregex'

    def get_search_terms(self, request):
        return [escape(term) for term in super().get_search_terms(request)]
