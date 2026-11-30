from django.conf import settings
from django.contrib import messages
from django.http import HttpResponse
from django.shortcuts import render, redirect
from django.views.decorators.http import require_http_methods
from .forms import ContactForm


def home(request):
    return render(request, "core/home.html")


def work(request):
    return render(request, "core/work.html")


def about(request):
    return render(request, "core/about.html")


@require_http_methods(["GET", "POST"])
def contact(request):
    form = ContactForm(request.POST or None)
    if request.method == "POST":
        if not settings.CONTACT_FORM_ENABLED:
            return render(request, "core/contact.html", {
                "form": form,
                "contact_form_enabled": False,
            }, status=503)
        if form.is_valid():
            form.save()
            messages.success(request, "Xabaringiz qabul qilindi. Tez orada siz bilan bog‘lanamiz.")
            return redirect("contact")
    return render(request, "core/contact.html", {
        "form": form,
        "contact_form_enabled": settings.CONTACT_FORM_ENABLED,
    })
