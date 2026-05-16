from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime

from agent.react_agent import agent as react_agent


app = FastAPI(
    title="Arrangement Agent API",
    description="AI Agent backend for arrangement and scheduling management",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MessageAnalysisRequest(BaseModel):
    message: str = Field(..., description="Message content to analyze")
    source_type: str = Field(..., description="Source conversation type: 'self' or 'test'")


class MessageAnalysisResponse(BaseModel):
    is_arrangement: bool
    arrangement_data: Optional[Dict[str, Any]] = None
    success: bool
    error: Optional[str] = None
    timestamp: int


@app.get("/")
async def root():
    return {
        "service": "Arrangement Agent API",
        "version": "1.0.0",
        "status": "running",
        "timestamp": int(datetime.now().timestamp() * 1000),
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": int(datetime.now().timestamp() * 1000)}


@app.post("/api/analyze-message", response_model=MessageAnalysisResponse)
async def analyze_message(request: MessageAnalysisRequest):
    """
    分析消息并判断是否是事务安排。
    
    只处理来自 'self' 或 'test' 的消息。
    如果是事务安排，调用智能体分析并返回安排数据；如果不是，返回 is_arrangement=False。
    """
    # 验证源类型
    if request.source_type not in ["self", "test"]:
        return MessageAnalysisResponse(
            is_arrangement=False,
            arrangement_data=None,
            success=True,
            error=None,
            timestamp=int(datetime.now().timestamp() * 1000),
        )

    try:
        # 调用智能体分析消息
        response = await react_agent.execute_sync(request.message)
        
        # 解析响应
        arrangement_data = react_agent.parse_arrangement(response)
        
        return MessageAnalysisResponse(
            is_arrangement=arrangement_data is not None,
            arrangement_data=arrangement_data,
            success=True,
            error=None,
            timestamp=int(datetime.now().timestamp() * 1000),
        )
        
    except Exception as e:
        print(f"[API Error] {str(e)}")
        return MessageAnalysisResponse(
            is_arrangement=False,
            arrangement_data=None,
            success=False,
            error=str(e),
            timestamp=int(datetime.now().timestamp() * 1000),
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
