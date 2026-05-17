/**
 * 摄像头相关类型定义
 * 参考: docs/v2.0/PRDV2.0.md 第 5 节「接口设计」
 */

/**
 * 摄像头设备信息
 */
export interface CameraDevice {
  deviceId: string
  label: string
}

/**
 * 拍照选项
 */
export interface CaptureOptions {
  /** 输出图片质量 0-1 */
  quality?: number
  /** 输出格式 */
  format?: 'jpeg' | 'png' | 'webp'
  /** 是否返回缩略图 */
  thumbnail?: boolean
  /** 缩略图宽度 */
  thumbnailWidth?: number
}

/**
 * 摄像头错误类型
 */
export type CameraErrorType =
  | 'permission-denied'    // 权限被拒绝
  | 'not-found'            // 未找到设备
  | 'device-in-use'         // 设备被占用
  | 'not-supported'         // 浏览器不支持
  | 'unknown'               // 未知错误

/**
 * 摄像头错误
 */
export interface CameraError {
  type: CameraErrorType
  message: string
  originalError?: Error
}

/**
 * 视频约束配置
 */
export interface VideoConstraints {
  /** 理想宽度 */
  width?: number
  /** 理想高度 */
  height?: number
  /** 帧率 */
  frameRate?: number
  /** 摄像头朝向 */
  facingMode?: 'user' | 'environment'
}

/**
 * 摄像头状态
 */
export type CameraStatus =
  | 'idle'           // 空闲
  | 'loading'        // 加载中
  | 'active'         // 运行中
  | 'error'          // 错误

/**
 * CameraCapture Props
 */
export interface CameraCaptureProps {
  /** 是否显示人脸检测框 */
  showFaceBox?: boolean
  /** 是否显示人脸关键点 */
  showKeypoints?: boolean
  /** 默认摄像头 ID */
  defaultCameraId?: string
  /** 视频约束配置 */
  videoConstraints?: VideoConstraints
}

/**
 * CameraCapture Emits
 */
export interface CameraCaptureEmits {
  /** 拍照完成事件，返回图片 Base64 数据 */
  capture: [dataUrl: string]
  /** 摄像头启动成功 */
  cameraReady: []
  /** 摄像头错误 */
  error: [error: CameraError]
}

/**
 * CameraCapture Methods (通过 ref 调用)
 */
export interface CameraCaptureExpose {
  /** 启动摄像头 */
  startCamera(deviceId?: string): Promise<void>
  /** 停止摄像头 */
  stopCamera(): void
  /** 执行拍照 */
  capture(): void
  /** 切换到下一个摄像头 */
  switchCamera(): Promise<void>
  /** 获取当前摄像头状态 */
  getStatus(): CameraStatus
}
