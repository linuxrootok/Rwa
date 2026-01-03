# Backend Dockerfile - WAR packaging for Tomcat 8 + JDK 8
# Multi-stage build for optimized image size

# Build stage
FROM maven:3.8-openjdk-8 AS build

WORKDIR /app

# Copy pom.xml first for better layer caching
COPY pom.xml .
# Download dependencies (this layer will be cached if pom.xml doesn't change)
RUN mvn dependency:go-offline -B

# Copy source code
COPY src ./src
# Build application
RUN mvn clean package -DskipTests -B

# Runtime stage - Tomcat 8 (JDK 8 compatible)
FROM tomcat:8.5-jre8

# Set labels for metadata
LABEL maintainer="user-management-team"
LABEL description="User Management System Backend"
LABEL version="1.0.0"

# Remove default Tomcat apps to reduce image size
RUN rm -rf /usr/local/tomcat/webapps/* && \
    rm -rf /usr/local/tomcat/conf/web.xml && \
    echo '<?xml version="1.0" encoding="UTF-8"?>' > /usr/local/tomcat/conf/web.xml && \
    echo '<web-app xmlns="http://xmlns.jcp.org/xml/ns/javaee"' >> /usr/local/tomcat/conf/web.xml && \
    echo '         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"' >> /usr/local/tomcat/conf/web.xml && \
    echo '         xsi:schemaLocation="http://xmlns.jcp.org/xml/ns/javaee' >> /usr/local/tomcat/conf/web.xml && \
    echo '         http://xmlns.jcp.org/xml/ns/javaee/web-app_3_1.xsd"' >> /usr/local/tomcat/conf/web.xml && \
    echo '         version="3.1">' >> /usr/local/tomcat/conf/web.xml && \
    echo '</web-app>' >> /usr/local/tomcat/conf/web.xml

# Copy WAR file from build stage
COPY --from=build /app/target/*.war /usr/local/tomcat/webapps/ROOT.war

# Install curl for health checks
RUN apt-get update && \
    apt-get install -y curl && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security
RUN groupadd -r tomcat && useradd -r -g tomcat tomcat && \
    chown -R tomcat:tomcat /usr/local/tomcat && \
    chmod -R 755 /usr/local/tomcat

# Switch to non-root user
USER tomcat

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

# Start Tomcat
CMD ["catalina.sh", "run"]


