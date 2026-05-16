from langchain_core.tools import tool

from utils.table_data import TableData
from utils.path_tool import get_abs_path



from typing import Generator
import json
import os
import glob

#from agent.react_agent import VisualizeAgent

from sqlalchemy import String, Integer, Float, Row
from sqlalchemy.orm import DeclarativeBase




@tool(description = "这个工具用于获取当前时间")
def get_time_now() -> str:
    return "2026-03-21 12:00:00"

@tool(description = "这个工具用于获取当前地点")
def get_location_now() -> str:
    return "广东省深圳市"




