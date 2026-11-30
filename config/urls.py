import os
from django.conf import settings
from django.contrib import admin
from django.urls import path, include

urlpatterns = [path("", include("core.urls"))]

# Admin panelini faqat lokal ishlab chiqishda yoki alohida yoqilganda ochamiz.
if settings.DEBUG or os.environ.get("DJANGO_ADMIN_ENABLED", "False").lower() == "true":
    urlpatterns.insert(0, path("django-admin/", admin.site.urls))
