package com.loggle.backend.global.exception;

import java.util.NoSuchElementException;
import java.util.stream.Collectors;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

	/**
	 * [Bad Request - 400]
	 * - 개발자가 직접 throw 하는 경우에 발생
	 * - 주로 로직상 유효하지 않은 값이나 조건이 위반됐을 때 사용
	 *   예: if (age < 0) throw new IllegalArgumentException("나이는 음수가 될 수 없습니다")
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
	 * [Forbidden - 403]
	 * - 인증은 되었지만 권한이 없을 때 발생
	 *
	 * [자동 발생]
	 * - Spring Security 필터 체인에서 권한 체크 실패 시 자동 발생
	 * [수동 발생]
	 * - 서비스/도메인 로직에서 권한 없는 리소스 접근 시 개발자가 직접 throw
	 *   예: throw new AccessDeniedException("해당 개발일지에 접근 권한이 없습니다.")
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
	 * [Not Found - 404]
	 * - 주로 리포지토리에서 데이터가 존재하지 않을 때 발생
	 *
	 * [수동 발생]
	 * - 개발자가 .orElseThrow()나 기타 조건문으로 수동 throw
	 *   예: userRepository.findById(id).orElseThrow(() -> new NoSuchElementException(...))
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
	 * [Conflict - 409]
	 * - 유니크 제약 조건 등 중복 데이터 삽입 시 발생
	 *
	 * [자동 발생]
	 * - DB에 중복된 키를 삽입 시 내부적으로 DuplicateKeyException 또는 DataIntegrityViolationException 발생 가능
	 */
	@ExceptionHandler(DuplicateKeyException.class)
	public ResponseEntity<ErrorResponse> handleConflict(DuplicateKeyException ex) {
		log.warn("[Conflict] {}", ex.getMessage());
		return ResponseEntity.status(HttpStatus.CONFLICT)
			.body(new ErrorResponse("이미 존재하는 리소스입니다."));
	}

	/**
	 * [Bad Request - 400]
	 * - DTO 바인딩 실패 시 자동으로 발생 (DTO 유효성 검사)
	 *
	 * [자동 발생]
	 * - @RequestBody + @Valid 조합 시 유효성 검사 실패
	 *   예: @NotBlank, @Size(min=1) 등 위반 → 필드 오류 목록 반환됨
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
	 * [Bad Request - 400]
	 * - @RequestParam, @PathVariable 등의 타입 변환 실패 시 자동 발생
	 *
	 * [자동 발생]
	 * - 예: /api?age=abc → int age 파싱 실패 시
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
	 * [Bad Request - 400]
	 * - 단일 필드 제약조건(@Min, @Pattern 등) 위반 시 자동 발생
	 *
	 * [자동 발생]
	 * - @RequestParam, @PathVariable 등에서 검증 어노테이션이 붙은 경우
	 *   예: @Min(1) Long id → id=0 요청 시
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
	 * [Internal Server Error - 500]
	 * - 서비스 로직 실행 중 예상치 못한 오류 발생 시
	 * - 외부 API 연동 실패, 데이터 처리 오류 등
	 *
	 * [수동 발생]
	 * - 서비스 레이어에서 비즈니스 로직 실패 시 개발자가 직접 throw
	 *   예: throw new RuntimeException("커밋 수집에 실패했습니다: " + e.getMessage())
	 * - 주로 FastAPI에서 받은 에러를 프론트에게 전달 할 용도
	 */
	@ExceptionHandler(RuntimeException.class)
	public ResponseEntity<ErrorResponse> handleRuntimeException(RuntimeException ex) {
		log.error("[Runtime Error] {}", ex.getMessage(), ex);
		String message = (ex.getMessage() == null || ex.getMessage().isBlank())
			? "처리 중 오류가 발생했습니다."
			: ex.getMessage();
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
			.body(new ErrorResponse(message));
	}

	/**
	 * [Internal Server Error - 500]
	 * - 위에서 처리되지 않은 모든 예외를 포괄
	 * - 가장 마지막에 선언해야 가장 늦게 매핑됨
	 *
	 * [자동 발생]
	 * - RuntimeException 또는 기타 예상치 못한 모든 오류
	 */
	@ExceptionHandler(Exception.class)
	public ResponseEntity<ErrorResponse> handleAll(Exception ex) {
		log.error("[Internal Server Error]", ex);
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
			.body(new ErrorResponse("서버 오류가 발생했습니다."));
	}
}
