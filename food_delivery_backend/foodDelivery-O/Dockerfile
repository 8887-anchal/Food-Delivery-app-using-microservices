FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY target/foodDelivery-O-0.0.1-SNAPSHOT.jar order.jar
EXPOSE 8003
ENTRYPOINT ["java", "-jar", "order.jar"]
