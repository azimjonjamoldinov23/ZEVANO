from django.contrib import admin
from .models import ContactMessage

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "project_type", "created_at", "is_read")
    list_filter = ("is_read", "project_type", "created_at")
    search_fields = ("name", "email", "message")
    readonly_fields = ("created_at",)

admin.site.site_header = "ZEVANO boshqaruv paneli"
admin.site.site_title = "ZEVANO admin"
admin.site.index_title = "Murojaatlar va sayt boshqaruvi"
