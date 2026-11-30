import json,struct,glob,numpy as np,os
def load_glb(f):
    b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bo=20+l+8
    nodes=j['nodes'];out=[]
    def mat(n):
        M=np.eye(4)
        if 'matrix' in n:M=np.array(n['matrix']).reshape(4,4).T
        else:
            T=np.eye(4);S=np.eye(4);R=np.eye(4)
            if 'translation' in n:T[:3,3]=n['translation']
            if 'scale' in n:S[0,0],S[1,1],S[2,2]=n['scale']
            if 'rotation' in n:
                x,y,z,w=n['rotation'];R[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
            M=T@R@S
        return M
    def walk(i,P):
        n=nodes[i];M=P@mat(n)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                a=j['accessors'][p['attributes']['POSITION']];bv=j['bufferViews'][a['bufferView']]
                o=bo+bv.get('byteOffset',0)+a.get('byteOffset',0)
                pos=np.frombuffer(b,dtype='<f4',count=a['count']*3,offset=o).reshape(-1,3).astype(float)
                pos=(M[:3,:3]@pos.T).T+M[:3,3]
                if 'indices' in p:
                    ia=j['accessors'][p['indices']];ib=j['bufferViews'][ia['bufferView']];io=bo+ib.get('byteOffset',0)+ia.get('byteOffset',0)
                    dt={5123:'<u2',5125:'<u4',5121:'u1'}[ia['componentType']]
                    idx=np.frombuffer(b,dtype=dt,count=ia['count'],offset=io).reshape(-1,3)
                else: idx=np.arange(len(pos)).reshape(-1,3)
                out.append((pos,idx))
        for c in n.get('children',[]):walk(c,M)
    for r in j['scenes'][j.get('scene',0)]['nodes']:walk(r,np.eye(4))
    return out
