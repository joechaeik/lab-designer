"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { Stage, Layer, Line, Circle, Text, Rect, Group, Label, Tag } from 'react-konva';
import { KonvaEventObject } from 'konva/lib/Node';

interface Point { x: number; y: number; }
interface Equipment {
  id: string; x: number; y: number; width: number; height: number;
  modelName: string; equipName: string; customName: string;
  showElectric: boolean; showGas: boolean; rotation: number;
}

const RoomCanvas = () => {
  const [points, setPoints] = useState<Point[]>([]);
  const [curMousePos, setCurMousePos] = useState<Point>({ x: 0, y: 0 });
  const [isClosed, setIsClosed] = useState(false);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isShiftPressed, setIsShiftPressed] = useState(false);

  // 1. 키보드 리스너 (Shift 감지)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Shift') setIsShiftPressed(true); };
    const handleKeyUp = (e: KeyboardEvent) => { if (e.key === 'Shift') setIsShiftPressed(false); };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // 2. 최적화: 좌표 보정 함수 (useCallback으로 노란불 해결)
  const getAdjustedPos = useCallback((pos: Point): Point => {
    // points 배열에 값이 있고 Shift가 눌린 상태일 때만 로직 실행
    if (isShiftPressed && points.length > 0) {
      const lastPoint = points[points.length - 1];
      const dx = Math.abs(pos.x - lastPoint.x);
      const dy = Math.abs(pos.y - lastPoint.y);

// 기울기에 따라 가로/세로 고정
    if (dx > dy) {
        return { x: pos.x, y: lastPoint.y };
    } else {
        return { x: lastPoint.x, y: pos.y };
    }
    
      return dx > dy ? { x: pos.x, y: lastPoint.y } : { x: lastPoint.x, y: pos.y };
    }
    return pos;
  }, [isShiftPressed, points]);

  // 3. 장비 조작 함수들
  const addTable = () => {
    const newTable: Equipment = {
      id: `table-${Date.now()}`, x: 1000, y: 600, width: 150, height: 75,
      modelName: "ST-1500 (Basic)", equipName: "실험용 테이블", customName: "분석용 메인 테이블",
      showElectric: true, showGas: true, rotation: 0,
    };
    setEquipments([...equipments, newTable]);
  };

  const toggleUtility = (id: string, type: 'E' | 'G') => {
    setEquipments(prev => prev.map(eq => eq.id === id ? 
      (type === 'E' ? { ...eq, showElectric: !eq.showElectric } : { ...eq, showGas: !eq.showGas }) : eq));
  };

  const rotateEquipment = (id: string) => {
    setEquipments(prev => prev.map(eq => eq.id === id ? { ...eq, rotation: (eq.rotation + 90) % 360 } : eq));
  };

  // 4. 클릭 핸들러
  const handleStageClick = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    if (e.target === stage) {
        setSelectedId(null);
      }
    // 2) 이미 방이 완성되었으면 더 이상 점을 찍지 않음
    if (isClosed) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    /// 보정된 좌표(Shift 등) 가져오기
    const adjustedPos = getAdjustedPos(pos);

    // 3) [중요] 도형 완성 체크 (거리 기반)
    // 타겟이 Stage가 아니더라도(Circle을 클릭했더라도) 거리 계산을 수행합니다.
    if (points.length > 2) {
      const firstPoint = points[0];
      const distance = Math.sqrt(
        Math.pow(firstPoint.x - adjustedPos.x, 2) + 
        Math.pow(firstPoint.y - adjustedPos.y, 2)
    );

    // 첫 점과 가까우면 방 완성
      if (distance < 20) { 
        setIsClosed(true);
        return; // 도형이 완성되면 점 추가 없이 종료
      }
    }
    


    
    setPoints((prev) => [...prev, adjustedPos]);
  };

  return (
    <div className="flex flex-col items-center bg-gray-50 p-6 rounded-2xl shadow-xl font-sans">
      {/* 메뉴 바 */}
      <div className="mb-6 flex gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <button onClick={() => { setPoints([]); setIsClosed(false); setEquipments([]); setSelectedId(null); }} className="px-5 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 font-bold">전체 초기화</button>
        <button onClick={addTable} className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold shadow-md">＋ 장비 추가 (1500x750)</button>
        <div className="flex items-center px-4 border-l text-sm text-slate-500 font-semibold italic">
          Naju Lab Scale: 20m x 12m
        </div>
      </div>

      {/* 대형 연구실용 스크롤 컨테이너 */}
      <div className="w-full max-w-6xl overflow-auto border border-slate-300 rounded-xl shadow-inner bg-white" style={{ maxHeight: '70vh' }}>
        <Stage 
          width={2000} height={1200} className="cursor-crosshair" 
          onClick={handleStageClick}
          onMouseMove={(e) => { 
            const pos = e.target.getStage()?.getPointerPosition(); 
            if (pos) setCurMousePos(getAdjustedPos(pos)); 
          }}
        >
          <Layer>
            <Text text="Large Lab Layout Mode" x={20} y={20} fill="#cbd5e1" fontStyle="italic" />
            <Line points={points.concat(isClosed ? [] : [curMousePos]).flatMap(p => [p.x, p.y])} stroke="#4f46e5" strokeWidth={3} closed={isClosed} fill={isClosed ? "rgba(79, 70, 229, 0.05)" : undefined} />
            
            {/* 길이 표시 */}
            {points.map((p, i) => {
              const nextP = isClosed ? points[(i + 1) % points.length] : points[i + 1] || (!isClosed && i === points.length - 1 ? curMousePos : null);
              if (!nextP) return null;
              const distance = Math.sqrt(Math.pow(nextP.x - p.x, 2) + Math.pow(nextP.y - p.y, 2));
              return (
                <Label key={`len-${i}`} x={(p.x + nextP.x) / 2} y={(p.y + nextP.y) / 2} listening={false}>
                  <Tag fill="white" stroke="#cbd5e1" strokeWidth={1} cornerRadius={4} />
                  <Text text={`${Math.round(distance * 10)}mm`} padding={4} fontSize={10} fill="#475569" fontStyle="bold" />
                </Label>
              );
            })}
            
            {/* 장비 배치 */}
            {equipments.map((eq) => (
              <Group 
                key={eq.id} x={eq.x} y={eq.y} draggable rotation={eq.rotation} offsetX={eq.width/2} offsetY={eq.height/2}
                onDblClick={() => setSelectedId(eq.id)}
                onMouseEnter={(e) => { setHoveredId(eq.id); e.target.getStage()!.container().style.cursor = 'pointer'; }} 
                onMouseLeave={(e) => { setHoveredId(null); e.target.getStage()!.container().style.cursor = 'default'; }}
                onDragEnd={(e) => setEquipments(prev => prev.map(item => item.id === eq.id ? { ...item, x: e.target.x(), y: e.target.y() } : item))}
              >
                <Rect width={eq.width} height={eq.height} fill="#fcd34d" stroke={selectedId === eq.id ? "#4f46e5" : "#d97706"} strokeWidth={2} cornerRadius={4} />
                <Text text={eq.customName} x={10} y={eq.height/2 - 6} fontSize={12} fill="#92400e" fontStyle="bold" />
                <Group x={eq.width - 35} y={5}>
                  {eq.showElectric && <Group><Circle radius={7} fill="#3b82f6" stroke="white" strokeWidth={1} /><Text text="E" x={-3.5} y={-4} fontSize={9} fill="white" fontStyle="bold" /></Group>}
                  {eq.showGas && <Group x={15}><Circle radius={7} fill="#ef4444" stroke="white" strokeWidth={1} /><Text text="G" x={-3.5} y={-4} fontSize={9} fill="white" fontStyle="bold" /></Group>}
                </Group>
                {selectedId === eq.id && (
                  <Group x={eq.width + 10} y={0} rotation={-eq.rotation}>
                    <Rect width={110} height={85} fill="#1e293b" cornerRadius={8} shadowBlur={10} />
                    <Group x={10} y={10} onClick={() => toggleUtility(eq.id, 'E')}><Rect width={90} height={18} fill={eq.showElectric ? "#3b82f6" : "#475569"} cornerRadius={4} /><Text text={eq.showElectric ? "E ON" : "E OFF"} x={10} y={4} fontSize={10} fill="white" /></Group>
                    <Group x={10} y={32} onClick={() => toggleUtility(eq.id, 'G')}><Rect width={90} height={18} fill={eq.showGas ? "#ef4444" : "#475569"} cornerRadius={4} /><Text text={eq.showGas ? "G ON" : "G OFF"} x={20} y={4} fontSize={10} fill="white" /></Group>
                    <Group x={10} y={54} onClick={() => rotateEquipment(eq.id)}><Rect width={90} height={18} fill="#10b981" cornerRadius={4} /><Text text="Rotate 90°" x={15} y={4} fontSize={10} fill="white" fontStyle="bold" /></Group>
                  </Group>
                )}
                {hoveredId === eq.id && !selectedId && (
                  <Label x={eq.width / 2} y={-15} listening={false} rotation={-eq.rotation}>
                    <Tag fill="#1e293b" pointerDirection="down" pointerWidth={10} pointerHeight={10} cornerRadius={8} />
                    <Text text={`${eq.modelName}\n${eq.customName}`} fontSize={11} padding={10} fill="white" />
                  </Label>
                )}
              </Group>
            ))}
            {points.map((p, i) => (
              <Circle key={i} x={p.x} y={p.y} radius={i === 0 && !isClosed ? 8 : 5} fill={i === 0 && !isClosed ? "#ef4444" : "#4f46e5"} stroke="white" strokeWidth={2} />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};

export default RoomCanvas;