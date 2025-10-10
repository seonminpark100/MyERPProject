FROM eclipse-temurin:21-jdk-focal

# 2. 빌드된 JAR 파일 경로 설정 (Gradle 기준)
ARG JAR_FILE=build/libs/*.jar

# 3. JAR 파일을 컨테이너로 복사
COPY ${JAR_FILE} app.jar

# 4. Spring Boot 애플리케이션 실행
ENTRYPOINT ["java", "-jar", "/app.jar"]

# 5. Spring Boot 포트 (8586) 노출
EXPOSE 8586