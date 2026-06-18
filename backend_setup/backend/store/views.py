import json

from django.conf import settings
from django.db import transaction
from django.db.models import Q, Sum
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Order, OrderItem, Product


def read_json(request):
    if not request.body:
        return {}
    return json.loads(request.body.decode("utf-8"))


def product_to_dict(product):
    return {
        "id": str(product.id),
        "name": product.name,
        "category": product.category,
        "price": product.price,
        "mrp": product.mrp,
        "stock": product.stock,
        "weight": product.weight,
        "image": product.image,
        "description": product.description,
        "featured": product.featured,
        "tags": product.tags,
        "createdAt": product.created_at.isoformat(),
    }


def order_to_dict(order):
    return {
        "id": f"ord-{order.id}",
        "customer": {
            "name": order.customer_name,
            "phone": order.customer_phone,
            "address": order.customer_address,
        },
        "items": [
            {
                "productId": str(item.product_id),
                "name": item.name,
                "quantity": item.quantity,
                "price": item.price,
            }
            for item in order.items.all()
        ],
        "total": order.total,
        "status": order.status,
        "createdAt": order.created_at.isoformat(),
    }


def health(_request):
    return JsonResponse({"ok": True, "service": "sister-gold-django-api"})


@csrf_exempt
@require_http_methods(["POST"])
def login(request):
    body = read_json(request)
    email = body.get("email")
    password = body.get("password")
    admin_email = getattr(settings, "DEMO_ADMIN_EMAIL", "admin@gold.test")
    admin_password = getattr(settings, "DEMO_ADMIN_PASSWORD", "admin123")

    if email == admin_email and password == admin_password:
        return JsonResponse({"token": "demo-admin-token", "user": {"name": "Admin", "email": email}})

    return JsonResponse({"message": "Invalid login"}, status=401)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def products(request):
    if request.method == "GET":
        rows = Product.objects.all()
        category = request.GET.get("category")
        search = request.GET.get("search")
        featured = request.GET.get("featured")

        if category and category != "All":
            rows = rows.filter(category=category)

        if search:
            rows = rows.filter(
                Q(name__icontains=search)
                | Q(category__icontains=search)
                | Q(description__icontains=search)
                | Q(tags__icontains=search)
            )

        if featured == "true":
            rows = rows.filter(featured=True)

        return JsonResponse([product_to_dict(product) for product in rows], safe=False)

    body = read_json(request)
    product = Product.objects.create(
        name=body.get("name", ""),
        category=body.get("category", ""),
        price=int(body.get("price") or 0),
        mrp=int(body.get("mrp") or body.get("price") or 0),
        stock=int(body.get("stock") or 0),
        weight=body.get("weight") or "1 gram gold plated",
        image=body.get("image", ""),
        description=body.get("description", ""),
        featured=bool(body.get("featured", False)),
        tags=body.get("tags") or [],
    )
    return JsonResponse(product_to_dict(product), status=201)


@csrf_exempt
@require_http_methods(["GET", "PUT", "DELETE"])
def product_detail(request, product_id):
    try:
        product = Product.objects.get(pk=product_id)
    except Product.DoesNotExist:
        return JsonResponse({"message": "Product not found"}, status=404)

    if request.method == "GET":
        return JsonResponse(product_to_dict(product))

    if request.method == "DELETE":
        product.delete()
        return HttpResponse(status=204)

    body = read_json(request)
    for field in ["name", "category", "weight", "image", "description", "featured", "tags"]:
        if field in body:
            setattr(product, field, body[field])

    for field in ["price", "mrp", "stock"]:
        if field in body:
            setattr(product, field, int(body[field] or 0))

    product.save()
    return JsonResponse(product_to_dict(product))


@csrf_exempt
@require_http_methods(["GET", "POST"])
def orders(request):
    if request.method == "GET":
        return JsonResponse([order_to_dict(order) for order in Order.objects.prefetch_related("items")], safe=False)

    body = read_json(request)
    customer = body.get("customer") or {}
    cart_items = body.get("items") or []

    if not cart_items:
        return JsonResponse({"message": "Order needs at least one item"}, status=400)

    with transaction.atomic():
        try:
            order = Order.objects.create(
                customer_name=customer.get("name", ""),
                customer_phone=customer.get("phone", ""),
                customer_address=customer.get("address", ""),
            )
            total = 0

            for cart_item in cart_items:
                product = Product.objects.select_for_update().get(pk=cart_item.get("productId"))
                quantity = max(1, int(cart_item.get("quantity") or 1))
                if product.stock < quantity:
                    raise ValueError(f"{product.name} has only {product.stock} stock")

                product.stock -= quantity
                product.save(update_fields=["stock", "updated_at"])
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    name=product.name,
                    quantity=quantity,
                    price=product.price,
                )
                total += product.price * quantity

            order.total = total
            order.save(update_fields=["total", "updated_at"])
        except Product.DoesNotExist:
            return JsonResponse({"message": "Product not found"}, status=404)
        except ValueError as error:
            return JsonResponse({"message": str(error)}, status=400)

    return JsonResponse(order_to_dict(order), status=201)


@csrf_exempt
@require_http_methods(["PATCH"])
def order_status(request, order_id):
    normalized_id = str(order_id).replace("ord-", "")
    try:
        order = Order.objects.get(pk=normalized_id)
    except Order.DoesNotExist:
        return JsonResponse({"message": "Order not found"}, status=404)

    body = read_json(request)
    status = body.get("status")
    allowed_statuses = {choice[0] for choice in Order.STATUS_CHOICES}

    if status not in allowed_statuses:
        return JsonResponse({"message": "Invalid status"}, status=400)

    order.status = status
    order.save(update_fields=["status", "updated_at"])
    return JsonResponse(order_to_dict(order))


def metrics(_request):
    revenue = Order.objects.aggregate(total=Sum("total"))["total"] or 0
    return JsonResponse(
        {
            "revenue": revenue,
            "products": Product.objects.count(),
            "orders": Order.objects.count(),
            "lowStock": Product.objects.filter(stock__lte=5).count(),
        }
    )
