def binary_search(values, target):
    left = 0
    right = len(values) - 1
    while left <= right:
        mid = (left + right) // 2
        if values[mid] == target:
            return mid
        if values[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1


# The input must be sorted in ascending order.
values = [2, 4, 7, 11, 15, 19, 23]
print(binary_search(values, 15))
print(binary_search(values, 6))
print(binary_search([2, 4, 4, 4, 8], 4))
print(binary_search([], 4))
