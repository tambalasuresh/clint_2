from django.core.management.base import BaseCommand

from store.models import Product


SAMPLE_PRODUCTS = [
    {
        "name": "Lakshmi Coin Necklace",
        "category": "Necklace",
        "price": 2499,
        "mrp": 3299,
        "stock": 18,
        "weight": "1 gram gold plated",
        "image": "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80",
        "description": "Temple-inspired necklace with a glossy 1 gram gold finish and adjustable chain.",
        "featured": True,
        "tags": ["bridal", "temple", "necklace"],
    },
    {
        "name": "Classic Kada Bangles",
        "category": "Bangles",
        "price": 1899,
        "mrp": 2499,
        "stock": 32,
        "weight": "1 gram gold plated",
        "image": "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=900&q=80",
        "description": "Everyday kada pair with smooth rounded edges and anti-tarnish coating.",
        "featured": True,
        "tags": ["bangles", "dailywear"],
    },
    {
        "name": "Ruby Drop Earrings",
        "category": "Earrings",
        "price": 999,
        "mrp": 1499,
        "stock": 44,
        "weight": "1 gram gold plated",
        "image": "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=900&q=80",
        "description": "Lightweight ruby-style stones with a rich gold tone for festive wear.",
        "featured": False,
        "tags": ["earrings", "festive"],
    },
    {
        "name": "Floral Adjustable Ring",
        "category": "Rings",
        "price": 699,
        "mrp": 999,
        "stock": 27,
        "weight": "1 gram gold plated",
        "image": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=80",
        "description": "Adjustable floral ring with polished petals and comfortable open band.",
        "featured": True,
        "tags": ["rings", "floral"],
    },
]


class Command(BaseCommand):
    help = "Seed sample 1 gram gold products."

    def handle(self, *args, **options):
        created = 0
        updated = 0

        for data in SAMPLE_PRODUCTS:
            _product, was_created = Product.objects.update_or_create(
                name=data["name"],
                defaults=data,
            )
            if was_created:
                created += 1
            else:
                updated += 1

        self.stdout.write(self.style.SUCCESS(f"Seed complete: {created} created, {updated} updated."))
