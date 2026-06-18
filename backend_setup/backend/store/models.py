from django.db import models


class Product(models.Model):
    name = models.CharField(max_length=180)
    category = models.CharField(max_length=80)
    price = models.PositiveIntegerField()
    mrp = models.PositiveIntegerField()
    stock = models.PositiveIntegerField(default=0)
    weight = models.CharField(max_length=80, default="1 gram gold plated")
    image = models.URLField(blank=True)
    description = models.TextField()
    featured = models.BooleanField(default=False)
    tags = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-featured", "-created_at"]

    def __str__(self):
        return self.name


class Order(models.Model):
    STATUS_CHOICES = [
        ("processing", "Processing"),
        ("packed", "Packed"),
        ("shipped", "Shipped"),
        ("delivered", "Delivered"),
        ("cancelled", "Cancelled"),
    ]

    customer_name = models.CharField(max_length=120)
    customer_phone = models.CharField(max_length=30)
    customer_address = models.TextField()
    total = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="processing")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Order #{self.id} - {self.customer_name}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, related_name="order_items", on_delete=models.PROTECT)
    name = models.CharField(max_length=180)
    quantity = models.PositiveIntegerField(default=1)
    price = models.PositiveIntegerField()

    @property
    def line_total(self):
        return self.price * self.quantity

    def __str__(self):
        return f"{self.name} x {self.quantity}"
