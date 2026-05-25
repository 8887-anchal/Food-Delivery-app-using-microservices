FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY target/foodDelivery-NO-0.0.1-SNAPSHOT.jar notification.jar
EXPOSE 8002
ENTRYPOINT ["java", "-jar", "notification.jar"]
