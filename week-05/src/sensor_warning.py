def needs_warning(readings, limit):
    for value in readings:
        if value > limit:
            return True
    return False

print(needs_warning([19, 21, 24], 24))
print(needs_warning([19, 25], 24))
