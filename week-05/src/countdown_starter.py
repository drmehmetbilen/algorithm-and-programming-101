def countdown(n):
    print(n)
    stop_here = True  # TODO: Choose a condition on n.
    if stop_here:
        return
    countdown(n - 1)

countdown(3)
