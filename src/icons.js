import {createElement, BookOpen, Camera, Archive, Info, Maximize, Minimize, Box, Image, ZoomIn,
  Eye, EyeOff, Plus, Minus, Scan, Move, Mouse, ArrowRight, ArrowUpRight, ChevronLeft,
  ChevronRight, X, Download, ArrowLeft, FileText, MapPin} from 'lucide'

const symbols={book:BookOpen,camera:Camera,archive:Archive,info:Info,maximize:Maximize,minimize:Minimize,
  box:Box,image:Image,eye:Eye,off:EyeOff,plus:Plus,minus:Minus,focus:Scan,move:Move,mouse:Mouse,
  arrow:ArrowRight,external:ArrowUpRight,left:ChevronLeft,right:ChevronRight,close:X,zoom:ZoomIn,
  download:Download,back:ArrowLeft,file:FileText,pin:MapPin}
export function svg(name){
  return createElement(symbols[name],{'stroke-width':1.65,'aria-hidden':'true'}).outerHTML
}
export const $=selector=>document.querySelector(selector)
export function fill(){
  document.querySelectorAll('[data-icon]').forEach(node=>node.outerHTML=svg(node.dataset.icon))
}
