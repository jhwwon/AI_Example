def print_gugudan():
    """2단부터 9단까지의 구구단을 출력하는 함수입니다."""
    for i in range(2, 10):
        print(f"--- {i}단 ---")
        for j in range(1, 10):
            print(f"{i} x {j} = {i*j}")
        print() # 단 사이에 빈 줄 추가

if __name__ == "__main__":
    print_gugudan()
