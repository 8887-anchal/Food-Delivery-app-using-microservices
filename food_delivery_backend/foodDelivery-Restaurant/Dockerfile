FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY target/restaurant-service-0.0.1-SNAPSHOT.jar restaurant.jar
EXPOSE 8004
ENTRYPOINT ["java", "-jar", "restaurant.jar"]
