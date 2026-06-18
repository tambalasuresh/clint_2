from django.contrib import admin

from .models import Order, OrderItem, Product


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["name", "price"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "price", "mrp", "stock", "featured"]
    list_filter = ["category", "featured"]
    search_fields = ["name", "category", "description"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "customer_name", "customer_phone", "total", "status", "created_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["customer_name", "customer_phone"]
    inlines = [OrderItemInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ["order", "name", "quantity", "price"]
