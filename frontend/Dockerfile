# 1단계: 빌드 스테이지 (Build Stage)
# Node.js 환경에서 프론트엔드 프로젝트를 빌드하여 정적 파일(HTML, CSS, JS)을 생성합니다.
FROM node:18-alpine as builder

# 작업 디렉토리를 /app으로 설정
WORKDIR /app

# package.json 파일을 복사하여 의존성 설치
# 의존성 설치 레이어를 분리하여 소스 코드 변경 시에도 npm install을 다시 하지 않도록 최적화
COPY package.json package-lock.json ./
RUN npm install

# 나머지 모든 소스 코드 복사
COPY . .

RUN npm run build 

# ----------------------------------------------------

# 2단계: 서비스 스테이지 (Service Stage)
# 경량 웹 서버인 Nginx를 사용하여 빌드된 정적 파일을 서빙합니다.
# 빌드 환경을 제외하고 최종 실행에 필요한 최소 환경만 사용하므로 컨테이너 크기가 작고 보안에 유리합니다.
FROM nginx:alpine

# 1단계에서 빌드된 결과물을 Nginx의 기본 웹 경로로 복사
# /app/build 경로가 실제 빌드 결과물 폴더와 맞는지 확인해 주세요.
COPY --from=builder /app/build /usr/share/nginx/html

# Nginx 기본 포트 (80) 노출
EXPOSE 80

# 컨테이너 시작 시 Nginx 서버 실행
CMD ["nginx", "-g", "daemon off;"]