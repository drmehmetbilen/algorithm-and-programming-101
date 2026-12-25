def linear_search(values, target):
    for i in range(len(values)):
        if values[i] == target:
            return i
    return -1


values = [8, 3, 5, 3, 9]
print(linear_search(values, 3))
print(linear_search(values, 9))
print(linear_search(values, 6))
print(linear_search([], 3))
