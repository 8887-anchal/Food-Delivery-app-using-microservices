FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY pom.xml .
COPY src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /build/target/foodDelivery-Auth-0.0.1-SNAPSHOT.jar auth.jar
EXPOSE 8001
ENTRYPOINT ["java", "-jar", "auth.jar"]
