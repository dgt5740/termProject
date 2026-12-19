# SubViews

월 구독 지출을 한눈에 파악할 수 있는 웹사이트입니다.

## 설치 및 실행
### 1. 패키지 설치
```bash
git clone https://github.com/dgt5740/termProject.git
cd termProject
npm install
```

### 2. 로컬 실행
http://localhost:5173
```
npm run dev
```

### 3. 빌드
TypeScript 타입 검사 및 프로덕션 정적 파일(dist/)을 생성합니다.
```
npm run build
```

### 4. 환경 변수 설정

프로젝트 폴더에 .env.local 파일을 생성하고 Firebase 설정값을 입력합니다. (.env.example 참고)
```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 5. 테스트
로컬 서버에서 실행 후 아래 항목들을 확인합니다.
- 로그인
- 구독 추가/수정
- 구독 통계
- 지출 현황 내보내기
- 공지사항

### 업데이트
결제 캘린더를 추가하였습니다.
- 월별 결제일 기준 활성 구독 일정
- 이번 달 예정 총액, 결제 예정 일수
- 최대 지출일 및 일별 상세 내역 조회