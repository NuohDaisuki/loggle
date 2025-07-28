package com.loggle.backend.global.exception;

import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 잘못된 요청 처리: IllegalArgumentException
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleBadRequest(IllegalArgumentException ex) {
        log.warn("[BadRequest] {}", ex.getMessage());
        String message = (ex.getMessage() == null || ex.getMessage().isBlank())
                ? "잘못된 요청입니다."
                : ex.getMessage();
        return ResponseEntity.badRequest().body(new ErrorResponse(message));
    }

    /**
     * 권한 없음: Spring Security에서 AccessDeniedException 발생
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex) {
        log.warn("[Forbidden] {}", ex.getMessage());
        String message = (ex.getMessage() == null || ex.getMessage().isBlank())
                ? "접근 권한이 없습니다."
                : ex.getMessage();
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new ErrorResponse(message));
    }

    /**
     * 리소스를 찾을 수 없음: NoSuchElementException
     */
    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(NoSuchElementException ex) {
        log.warn("[Not Found] {}", ex.getMessage());
        String message = (ex.getMessage() == null || ex.getMessage().isBlank())
                ? "요청한 리소스를 찾을 수 없습니다."
                : ex.getMessage();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse(message));
    }

    /**
     * 중복 리소스 등록 시: DuplicateKeyException
     */
    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseEntity<ErrorResponse> handleConflict(DuplicateKeyException ex) {
        log.warn("[Conflict] {}", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorResponse("이미 존재하는 리소스입니다."));
    }

    /**
     * DTO 유효성 검사 실패: @Valid 적용된 객체에서 필드 오류 발생
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        String errorMsg = ex.getBindingResult().getFieldErrors().stream()
                .map(err -> err.getField() + ": " + err.getDefaultMessage())
                .collect(Collectors.joining(", "));
        log.warn("[Validation] {}", errorMsg);
        return ResponseEntity.badRequest().body(new ErrorResponse(errorMsg));
    }

    /**
     * @RequestParam, @PathVariable 등에서 타입 변환 실패 시
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        log.warn("[TypeMismatch] {}", ex.getMessage());
        String param = ex.getName();
        String requiredType = ex.getRequiredType() != null ? ex.getRequiredType().getSimpleName() : "알 수 없음";
        String message = String.format("요청 파라미터 '%s'의 타입이 잘못되었습니다. (요청값: '%s', 필요 타입: %s)",
                param, ex.getValue(), requiredType);
        return ResponseEntity.badRequest().body(new ErrorResponse(message));
    }

    /**
     * 단일 필드 검증 실패: @RequestParam, @PathVariable의 제약조건 위반 시
     */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(ConstraintViolationException ex) {
        String errorMsg = ex.getConstraintViolations().stream()
                .map(v -> v.getPropertyPath() + ": " + v.getMessage())
                .collect(Collectors.joining(", "));
        log.warn("[ConstraintViolation] {}", errorMsg);
        return ResponseEntity.badRequest().body(new ErrorResponse(errorMsg));
    }

    /**
     * 처리되지 않은 모든 예외 (가장 마지막에 둬야 함)
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleAll(Exception ex) {
        log.error("[Internal Server Error]", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("서버 오류가 발생했습니다."));
    }
}
