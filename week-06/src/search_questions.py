values = [8, 3, 5, 3, 9]
target = 3

print(target in values)
print(values.count(target))
if target in values:
    print(values.index(target))
else:
    print(-1)

last = -1
for i in range(len(values)):
    if values[i] == target:
        last = i
print(last)
