FROM maven:3.9-eclipse-temurin-17-alpine
WORKDIR /app
ENV TZ=Asia/Shanghai
ENV JAVA_TOOL_OPTIONS=-Duser.timezone=Asia/Shanghai
COPY pom.xml .
COPY src ./src
RUN mvn -q -DskipTests package
EXPOSE 8080
CMD ["java","-jar","/app/target/traffic-platform-0.0.1-SNAPSHOT.jar"]
