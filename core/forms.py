from django import forms
from .models import ContactMessage

class ContactForm(forms.ModelForm):
    class Meta:
        model = ContactMessage
        fields = ["name", "email", "project_type", "message"]
        labels = {
            "name": "Ismingiz",
            "email": "Elektron pochta",
            "project_type": "Loyiha turi",
            "message": "Xabar",
        }
        widgets = {
            "name": forms.TextInput(attrs={"placeholder": "Ismingizni kiriting", "autocomplete": "name"}),
            "email": forms.EmailInput(attrs={"placeholder": "email@example.com", "autocomplete": "email"}),
            "project_type": forms.Select(choices=[
                ("", "Loyiha turini tanlang"),
                ("Website", "Veb-sayt"),
                ("3D / Motion", "3D va animatsiya"),
                ("Brand identity", "Brend dizayni"),
                ("Other", "Boshqa"),
            ]),
            "message": forms.Textarea(attrs={"placeholder": "G‘oyangiz haqida yozing...", "rows": 5}),
        }

    def clean_message(self):
        value = self.cleaned_data["message"].strip()
        if len(value) < 10:
            raise forms.ValidationError("Kamida 10 ta belgi yozing.")
        return value
