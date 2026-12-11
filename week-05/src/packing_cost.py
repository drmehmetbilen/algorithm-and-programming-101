def boxes_needed(cups):
    return (cups + 3) // 4

def packing_cost(cups, box_price):
    boxes = boxes_needed(cups)
    return boxes * box_price

print(packing_cost(9, 5))
