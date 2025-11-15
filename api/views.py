import json
from django.http import JsonResponse, HttpResponseBadRequest
from django.views.decorators.csrf import csrf_exempt
from .models import Mentor, Feedback

@csrf_exempt
def submit_feedback(request):
    if request.method != 'POST':
        return HttpResponseBadRequest('POST only')

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return HttpResponseBadRequest('Invalid JSON')

    name = data.get('name', '') or 'Anonymous'
    mentor_name = data.get('mentor', '') or ''
    week = data.get('week', '') or ''
    rating = data.get('rating')
    comment = data.get('comment', '') or ''

    if not rating:
        return JsonResponse({'error': 'rating required'}, status=400)

    mentor_obj = None
    if mentor_name:
        mentor_obj, _ = Mentor.objects.get_or_create(name=mentor_name)

    fb = Feedback.objects.create(
        name=name,
        mentor=mentor_obj,
        week=week,
        rating=int(rating),
        comment=comment
    )

    return JsonResponse({'status':'ok','id': fb.id})


def list_feedback(request):
    qs = Feedback.objects.select_related('mentor').order_by('-created_at')[:1000]
    items = []
    for f in qs:
        items.append({
            'id': f.id,
            'name': f.name,
            'mentor': f.mentor.name if f.mentor else '',
            'week': f.week,
            'rating': f.rating,
            'comment': f.comment,
            'created_at': f.created_at.strftime('%Y-%m-%d %H:%M:%S'),
        })
    return JsonResponse(items, safe=False)
