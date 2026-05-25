FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY target/foodDelivery-0.0.1-SNAPSHOT.jar gateway.jar
EXPOSE 8000
ENTRYPOINT ["java", "-jar", "gateway.jar"]
