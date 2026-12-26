"""Vẽ dải tám khung ngọn lửa cho trang đi thử: python3 xuat_lua.py"""
from dodac import *
from loidai import lua_lon
from pix import sheet
f = [lua_lon(i, 8, 26, 40) for i in range(8)]; sheet([a.image() if hasattr(a, 'image') else a for a in f]).save('../choi/ve/lua.webp', lossless=True)
