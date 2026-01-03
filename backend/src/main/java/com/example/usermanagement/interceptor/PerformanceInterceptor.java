package com.example.usermanagement.interceptor;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@Component
public class PerformanceInterceptor implements HandlerInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(PerformanceInterceptor.class);
    private static final long SLOW_REQUEST_THRESHOLD = 1000; // 1 second

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        long startTime = System.currentTimeMillis();
        request.setAttribute("perfStartTime", startTime);
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, 
                               Object handler, Exception ex) {
        Long startTime = (Long) request.getAttribute("perfStartTime");
        if (startTime != null) {
            long executeTime = System.currentTimeMillis() - startTime;
            
            if (executeTime > SLOW_REQUEST_THRESHOLD) {
                logger.warn("SLOW REQUEST: {} {} took {}ms (threshold: {}ms)", 
                    request.getMethod(),
                    request.getRequestURI(),
                    executeTime,
                    SLOW_REQUEST_THRESHOLD);
            }
        }
    }
}


