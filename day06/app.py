"""
퇴사 여부 예측 시스템
저장된 모델과 스케일러를 로드하여 퇴사 여부를 예측하는 웹 인터페이스
"""

import streamlit as st
import pandas as pd
import numpy as np
import pickle

# ==================== 데이터 및 모델 로드 ====================
# 조건 5: @st.cache_data 데코레이터 사용하여 데이터 로드 함수 캐싱
@st.cache_data
def load_model():
    """
    저장된 모델을 로드하는 함수
    캐시에 저장하여 호출 시 재사용
    """
    with open('hr_model.pkl', 'rb') as f:
        model = pickle.load(f)
    return model

@st.cache_data
def load_scaler():
    """
    저장된 스케일러를 로드하는 함수
    캐시에 저장하여 호출 시 재사용
    """
    with open('scaler.pkl', 'rb') as f:
        scaler = pickle.load(f)
    return scaler

@st.cache_data
def load_feature_importances():
    """
    저장된 변수 중요도를 로드하는 함수
    """
    try:
        with open('feature_importances.pkl', 'rb') as f:
            feature_importances = pickle.load(f)
        return feature_importances
    except:
        return None

@st.cache_data
def load_evaluation_metrics():
    """
    저장된 모델 평가 지표를 로드하는 함수
    """
    try:
        with open('evaluation_metrics.pkl', 'rb') as f:
            metrics = pickle.load(f)
        return metrics
    except:
        return None

# ==================== 메인 애플리케이션 ====================
def main():
    # 페이지 설정
    st.set_page_config(
        page_title="퇴사 여부 예측 시스템 구현",
        page_icon="📊",
        layout="wide"
    )
    
    # 조건 4: 타이틀 및 설명 - 퇴사 여부 예측 시스템 구현
    st.title("퇴사 여부 예측 시스템")
    st.markdown("""
    이 시스템은 **RandomForest 모델**을 사용하여 직원의 퇴사 가능성을 예측합니다.  
    직원의 만족도, 프로젝트 수, 근무 연수를 입력하면 퇴사 확률을 계산합니다.
    """)
    st.divider()
    
    # 모델 및 데이터 로드
    try:
        model = load_model()
        scaler = load_scaler()
        feature_importances = load_feature_importances()
        evaluation_metrics = load_evaluation_metrics()
    except FileNotFoundError as e:
        st.error("""
        필요한 파일을 찾을 수 없습니다.
        
        다음 파일들이 같은 디렉토리에 있는지 확인하세요:
        - hr_model.pkl
        - scaler.pkl
        - feature_importances.pkl
        - evaluation_metrics.pkl
        
        먼저 Jupyter Notebook에서 모델을 학습하고 피클 파일을 저장해주세요.
        """)
        return
    
    # 사이드바에 모델 정보 표시
    with st.sidebar:
        st.header("모델 정보")
        st.info("""
        **모델**: RandomForestClassifier
        **트리 개수**: 100
        **사용 특성**: 3개
        **스케일링**: StandardScaler
        """)
        
        # 사용된 특성 표시
        st.subheader("사용 특성")
        st.markdown("""
        1. satisfaction_level (만족도)
        2. number_project (프로젝트 수)
        3. time_spend_company (근무 연수)
        """)
        
        # 조건 7: 추가 평가 지표 표시 (precision, recall, f1-score)
        if evaluation_metrics is not None:
            st.subheader("모델 성능 평가")
            
            col1, col2 = st.columns(2)
            with col1:
                st.metric("정확도", f"{evaluation_metrics['accuracy']:.2%}")
            with col2:
                st.metric("AUC", f"{evaluation_metrics['auc']:.3f}")
            
            st.markdown("**퇴사 예측 성능**")
            metric_col1, metric_col2, metric_col3 = st.columns(3)
            with metric_col1:
                st.metric("Precision", f"{evaluation_metrics['precision']:.2%}")
            with metric_col2:
                st.metric("Recall", f"{evaluation_metrics['recall']:.2%}")
            with metric_col3:
                st.metric("F1-Score", f"{evaluation_metrics['f1']:.2%}")
            
            with st.expander("지표 설명"):
                st.markdown("""
                - **Accuracy**: 전체 예측 중 정확한 예측 비율
                - **AUC**: ROC 곡선 아래 면적
                - **Precision**: 퇴사로 예측한 것 중 실제 퇴사 비율
                - **Recall**: 실제 퇴사자 중 정확히 예측한 비율
                - **F1-Score**: Precision과 Recall의 조화평균
                """)
        
        # 조건 7: 특성 중요도 시각화 - st.bar_chart() 사용
        if feature_importances is not None:
            st.subheader("변수 중요도")
            
            selected_features = feature_importances[
                feature_importances['Feature'].isin([
                    'satisfaction_level', 
                    'number_project', 
                    'time_spend_company'
                ])
            ].sort_values(by='Importance', ascending=False)
            
            if not selected_features.empty:
                st.bar_chart(
                    data=selected_features.set_index('Feature')['Importance'],
                    height=250
                )
    
    # ==================== 사용자 입력 섹션 ====================
    st.header("직원 정보 입력")
    st.markdown("아래 정보를 입력해주세요.")
    
    # 조건 6: 입력값 범위 - 각 특성의 적절한 범위 설정
    col1, col2, col3 = st.columns(3)
    
    with col1:
        # 조건 4: 만족도(satisfaction_level) - slider 위젯 (0.0-1.0 범위)
        satisfaction_level = st.slider(
            "만족도 (Satisfaction Level)",
            min_value=0.0,
            max_value=1.0,
            value=0.5,
            step=0.01,
            help="직원의 만족도 점수 (0: 매우 불만족, 1: 매우 만족)"
        )
    
    with col2:
        # 조건 4: 프로젝트 수(number_project) - number_input 위젯 (1-10 범위)
        number_project = st.number_input(
            "프로젝트 수 (Number of Projects)",
            min_value=1,
            max_value=10,
            value=3,
            step=1,
            help="참여한 프로젝트 개수"
        )
    
    with col3:
        # 조건 4: 근무 연수(time_spend_company) - number_input 위젯 (1-20 범위)
        time_spend_company = st.number_input(
            "근무 연수 (Years at Company)",
            min_value=1,
            max_value=20,
            value=3,
            step=1,
            help="회사에서 근무한 기간 (연 단위)"
        )
    
    st.divider()
    
    # ==================== 예측 버튼 ====================
    # 조건 4: 예측 기능 - 버튼 클릭 시 예측 실행
    if st.button("퇴사 여부 예측하기", type="primary", use_container_width=True):
        
        # 조건 5: 사용자 입력을 NumPy 배열로 변환
        input_array = np.array([[satisfaction_level, number_project, time_spend_company]])
        
        # 조건 5: 동일한 스케일러로 스케일링
        input_scaled = scaler.transform(input_array)
        
        # 예측 수행
        prediction = model.predict(input_scaled)[0]
        prediction_proba = model.predict_proba(input_scaled)[0]
        
        # 조건 4: 결과 표시 - 예측 결과(퇴사/잔류)와 확률 표시
        st.header("예측 결과")
        
        result_col1, result_col2 = st.columns(2)
        
        with result_col1:
            # 조건 4: 퇴사 예측 시 빨간색 오류 메시지(st.error)
            if prediction == 1:
                st.error("""
                ### 퇴사 예상
                이 직원은 퇴사할 가능성이 높습니다.
                """)
            # 조건 4: 잔류 예측 시 녹색 성공 메시지(st.success)
            else:
                st.success("""
                ### 잔류 예상
                이 직원은 회사에 잔류할 가능성이 높습니다.
                """)
        
        with result_col2:
            st.metric(
                label="퇴사 확률",
                value=f"{prediction_proba[1]:.1%}",
                delta=f"잔류 확률: {prediction_proba[0]:.1%}"
            )
        
        # 확률 분포 시각화
        st.subheader("확률 분포")
        prob_df = pd.DataFrame({
            '구분': ['잔류', '퇴사'],
            '확률': [prediction_proba[0], prediction_proba[1]]
        })
        st.bar_chart(prob_df.set_index('구분')['확률'])
        
        # 입력 데이터 요약
        with st.expander("입력 데이터 요약"):
            summary_data = {
                "항목": ["만족도", "프로젝트 수", "근무 연수"],
                "값": [
                    f"{satisfaction_level:.2f}",
                    number_project,
                    time_spend_company
                ]
            }
            st.table(pd.DataFrame(summary_data))
        
        # 조건 6: 사용자 경험 - 직관적인 UI 구성 및 명확한 결과 제시
        st.subheader("해석 및 제안")
        
        if prediction == 1:
            if satisfaction_level < 0.5:
                st.warning("만족도가 낮습니다. 직원 만족도 개선이 필요합니다.")
            if number_project > 5:
                st.warning("프로젝트 수가 많습니다. 업무 부담 조정을 고려하세요.")
            if time_spend_company < 2:
                st.info("재직 기간이 짧습니다. 초기 적응 지원을 강화하세요.")
        else:
            st.success("현재 상태를 유지하면서 지속적인 관리가 필요합니다.")

# ==================== 앱 실행 ====================
if __name__ == "__main__":
    main()