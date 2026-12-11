def delivery_fee(distance_km, pickup=False):
    if pickup:
        return 0
    if distance_km <= 5:
        return 12
    return 12 + (distance_km - 5) * 2

print(delivery_fee(5))
print(delivery_fee(8))
print(delivery_fee(8, pickup=True))
