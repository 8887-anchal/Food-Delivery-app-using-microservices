FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY target/foodDelivery-Auth-0.0.1-SNAPSHOT.jar auth.jar
EXPOSE 8001
ENTRYPOINT ["java", "-jar", "auth.jar"]
