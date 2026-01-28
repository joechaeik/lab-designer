"use client";
import React, { useState } from 'react';
import { Stage, Layer, Line, Circle, Text, Rect, Group, Label, Tag } from 'react-konva';
import { KonvaEventObject } from 'konva/lib/Node';

interface Point { x: number; y: number; }
interface Equipment {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  modelName: string;
  equipName: string;
  customName: string;
}

const RoomCanvas = () => {
  const [points, setPoints] = useState<Point[]>([]);
  const [curMousePos, setCurMousePos] = useState<Point>({ x: 0, y: 0 });
  const [isClosed, setIsClosed] = useState(false);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const addTable = () => {
    const newTable: Equipment = {
      id: `table-${Date.now()}`,
      x: 200, // 생성 위치 조정
      y: 200,
      width: 150,
      height: 75,
      modelName: "ST-1500 (Basic)",
      equipName: "실험용 테이블",
      customName: "분석용 메인 테이블",
    };
    setEquipments([...equipments, newTable]);
  };

  return (
    <div className="flex flex-col items-center bg-gray-50 p-6 rounded-2xl shadow-xl">
      {/* 컨트롤 바 */}
      <div className="mb-6 flex gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <button 
          onClick={() => { setPoints([]); setIsClosed(false); setEquipments([]); setHoveredId(null); }} 
          className="px-5 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-all font-bold"
        >
          전체 초기화
        </button>
        <button 
          onClick={addTable} 
          className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-bold shadow-md"
        >
          ＋ 장비 추가 (1500x750)
        </button>
      </div>

      <Stage 
        width={800} 
        height={600} 
        className="bg-white border border-slate-300 rounded-xl shadow-inner"
        onClick={(e) => {
          if (isClosed) return;
          const stage = e.target.getStage();
          const pos = stage?.getPointerPosition();
          if (pos) setPoints([...points, pos]);
        }}
        onMouseMove={(e) => {
          const stage = e.target.getStage();
          const pos = stage?.getPointerPosition();
          if (pos) setCurMousePos(pos);
        }}
      >
        <Layer>
          {/* 가이드 텍스트 */}
          <Text text="Naju Lab - Equipment Placement Mode" x={20} y={20} fill="#94a3b8" fontStyle="italic" />

          {/* 방 구조 */}
          <Line 
            points={points.concat(isClosed ? [] : [curMousePos]).flatMap(p => [p.x, p.y])} 
            stroke="#4f46e5" strokeWidth={3} closed={isClosed} fill={isClosed ? "rgba(79, 70, 229, 0.05)" : undefined} 
          />
          
          {/* 장비 블록 */}
          {equipments.map((eq) => (
            <Group 
              key={eq.id} 
              x={eq.x} y={eq.y} 
              draggable 
              onMouseEnter={(e) => {
                setHoveredId(eq.id);
                // 마우스 커서를 포인터 모양으로 변경
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = 'pointer';
              }} 
              onMouseLeave={(e) => {
                setHoveredId(null);
                // 마우스 커서 원복
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = 'default';
              }}
              onDragStart={() => setHoveredId(null)}
            >
              <Rect 
                width={eq.width} height={eq.height} 
                fill="#fcd34d" stroke="#d97706" strokeWidth={2} cornerRadius={4}
                shadowBlur={hoveredId === eq.id ? 15 : 0}
                shadowOpacity={0.3}
              />
              <Text 
                text={eq.customName} x={10} y={eq.height / 2 - 6} 
                fontSize={12} fill="#92400e" fontStyle="bold" 
              />
              
              {/* 호버 팝업 - listening={false}가 핵심! */}
              {hoveredId === eq.id && (
                <Label x={eq.width / 2} y={-10} listening={false}>
                  <Tag 
                    fill="#1e293b" pointerDirection="down" pointerWidth={10} 
                    pointerHeight={10} lineJoin="round" cornerRadius={8} 
                  />
                  <Text 
                    text={`[모델] ${eq.modelName}\n[장비] ${eq.equipName}\n[별칭] ${eq.customName}`} 
                    fontSize={12} padding={12} fill="white" lineHeight={1.4} 
                  />
                </Label>
              )}
            </Group>
          ))}

          {/* 클릭 지점 표시 */}
          {points.map((p, i) => (
            <Circle key={i} x={p.x} y={p.y} radius={5} fill="#4f46e5" stroke="white" strokeWidth={2} />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};

export default RoomCanvas;