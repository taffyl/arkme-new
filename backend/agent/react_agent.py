from typing import Generator, Optional, Dict, Any
import json

from langchain.agents import create_agent
from model.factory import chat_model
from utils.prompt_loader import load_system_prompt, load_visualize_prompt


from agent.tools.agent_tools import get_time_now, get_location_now
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage, ToolMessage


class ReactAgent(object):
    def __init__(self):
        
        """
        初始化实例，创建并配置智能体（Agent）。

        该构造函数通过调用 create_agent 函数来初始化 self.agent 属性。
        配置包括指定聊天模型、系统提示词、可用的工具列表以及中间件处理链。
        """
        
        self.agent = create_agent(
            model = chat_model,
            system_prompt = load_system_prompt(),
            tools = [get_time_now, get_location_now]
        )

    def execute_stream(self, query: str) -> Generator[str]:
        
        input_dict = {
            "messages": [
                    {
                    "data":{
                        "user_authority": "read"
                    },
                    "role": "user",
                    "content": query
                    },
                ]
            }
        
        print(input_dict)
        
        for chunk in self.agent.stream(input_dict, stream_mode = "values", context = {"prompt": "system"}):
            lastest_message = chunk["messages"][-1]

            if isinstance(lastest_message, AIMessage):
                yield lastest_message.content
            elif isinstance(lastest_message, ToolMessage):
                if lastest_message.name == "plot_two_list":
                    yield lastest_message.content

    async def execute_sync(self, query: str) -> Optional[str]:
        """
        同步执行并返回完整的响应结果
        
        Args:
            query: 用户输入的消息
            
        Returns:
            返回智能体的响应，可能是 JSON 字符串或 "None"
        """
        try:
            input_dict = {
                "messages": [
                    {
                        "data": {
                            "user_authority": "read"
                        },
                        "role": "user",
                        "content": query
                    },
                ]
            }
            
            # 调用智能体
            result = await self.agent.ainvoke(input_dict)
            
            # 获取最后一条消息
            messages = result.get("messages", [])
            for message in reversed(messages):
                if isinstance(message, AIMessage) and message.content:
                    content = message.content.strip()
                    print(f"[Agent Response] {content}")
                    
                    # 清理响应内容（移除可能的markdown标签）
                    content = self._clean_response(content)
                    return content
            
            return None
        except Exception as e:
            print(f"[Agent Error] {str(e)}")
            return None

    def _clean_response(self, content: str) -> str:
        """清理响应内容，移除可能的markdown标签"""
        # 移除 ```json 和 ``` 标记
        content = content.strip()
        if content.startswith("```json"):
            content = content[7:].strip()
        if content.startswith("```"):
            content = content[3:].strip()
        if content.endswith("```"):
            content = content[:-3].strip()
        return content

    def parse_arrangement(self, response: str) -> Optional[Dict[str, Any]]:
        """
        解析智能体的响应为安排对象
        
        Args:
            response: 智能体返回的字符串
            
        Returns:
            如果是有效JSON则返回字典，否则返回None
        """
        if not response or response == "None":
            return None
        
        try:
            # 尝试解析JSON
            result = json.loads(response)
            
            # 验证必需字段
            required_fields = ["name", "time", "address", "person", "discription", "priority"]
            for field in required_fields:
                if field not in result:
                    print(f"[Parse Error] Missing field: {field}")
                    return None
            
            # 验证priority是数字
            if not isinstance(result["priority"], (int, float)):
                print(f"[Parse Error] priority must be a number")
                return None
                
            return result
        except json.JSONDecodeError as e:
            print(f"[Parse Error] Invalid JSON: {str(e)}")
            return None


agent = ReactAgent()

if __name__ == "__main__":
    import asyncio
    
    # 测试同步调用
    test_cases = [
        "我明天去游泳",
        "下周一参加会议",
        "今天天气真好",
        "明天见"
    ]
    
    async def run_tests():
        print("=" * 60)
        print("Testing React Agent")
        print("=" * 60)
        for test in test_cases:
            print(f"\n[Input] {test}")
            response = await agent.execute_sync(test)
            print(f"[Output] {response}")
            if response:
                parsed = agent.parse_arrangement(response)
                print(f"[Parsed] {parsed}")
    
    asyncio.run(run_tests())
