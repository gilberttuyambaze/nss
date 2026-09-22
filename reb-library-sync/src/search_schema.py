"""Typesense schemas for NSS Library search.

The document collection is optimized for catalogue search and facets. The page
collection is optimized for locating the exact page and snippet. Phase 3 adds a
vector field to `nss_library_pages` without changing document identifiers.
"""

DOCUMENTS_COLLECTION = "nss_library_documents"
PAGES_COLLECTION = "nss_library_pages"

DOCUMENTS_SCHEMA = {
    "name": DOCUMENTS_COLLECTION,
    "enable_nested_fields": False,
    "fields": [
        {"name": "resource_id", "type": "int32", "facet": False},
        {"name": "title", "type": "string", "sort": True},
        {"name": "author", "type": "string", "optional": True},
        {"name": "subject", "type": "string", "facet": True},
        {"name": "levels", "type": "string[]", "facet": True},
        {"name": "year", "type": "int32", "facet": True, "optional": True},
        {"name": "document_type", "type": "string", "facet": True},
        {"name": "language", "type": "string", "facet": True},
        {"name": "tags", "type": "string[]", "facet": True},
        {"name": "page_count", "type": "int32", "optional": True},
        {"name": "summary", "type": "string", "optional": True},
        {"name": "cover_url", "type": "string", "optional": True, "index": False},
        {"name": "download_url", "type": "string", "optional": True, "index": False},
        {"name": "visibility", "type": "string", "facet": True},
        {"name": "updated_at", "type": "int64", "sort": True},
    ],
    "default_sorting_field": "updated_at",
}

PAGES_SCHEMA = {
    "name": PAGES_COLLECTION,
    "enable_nested_fields": False,
    "fields": [
        {"name": "resource_id", "type": "int32", "facet": True},
        {"name": "page_number", "type": "int32", "sort": True},
        {"name": "chunk_number", "type": "int32"},
        {"name": "title", "type": "string"},
        {"name": "subject", "type": "string", "facet": True},
        {"name": "levels", "type": "string[]", "facet": True},
        {"name": "year", "type": "int32", "facet": True, "optional": True},
        {"name": "document_type", "type": "string", "facet": True},
        {"name": "language", "type": "string", "facet": True},
        {"name": "headings", "type": "string", "optional": True},
        {"name": "content", "type": "string"},
        {"name": "visibility", "type": "string", "facet": True},
    ],
}
