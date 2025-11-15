from django.contrib import admin
from django.urls import path, include
from django.shortcuts import render

def home(request):
    return render(request, 'index.html')

urlpatterns = [
    path('', home),  # THIS LOADS index.html
    path('submit/', lambda r: render(r, 'submit.html')),
    path('feedback/', lambda r: render(r, 'feedback.html')),
    path('stats/', lambda r: render(r, 'stats.html')),
    path('about/', lambda r: render(r, 'about.html')),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]
