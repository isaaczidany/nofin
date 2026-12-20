def text_col(width_attr, extra=''):
    return f'''        <LinearLayout
            android:id="@+id/txt"
            {width_attr}
            {extra}android:layout_height="wrap_content"
            android:orientation="vertical">

            <TextView android:id="@+id/lbl" style="@style/WSmall" />

            <LinearLayout
                android:id="@+id/valrow"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:baselineAligned="true"
                android:orientation="horizontal">

                <TextView
                    android:id="@+id/cur"
                    style="@style/WRowText"
                    android:layout_marginEnd="3dp" />

                <TextView
                    android:id="@+id/val"
                    style="@style/WRowText"
                    android:layout_width="0dp"
                    android:layout_weight="1"
                    android:textSize="24sp"
                    android:textStyle="bold" />
            </LinearLayout>

            <TextView android:id="@+id/sub" style="@style/WSmall" />

            <TextView android:id="@+id/day" style="@style/WSmall" />

            <TextView
                android:id="@+id/msg"
                style="@style/WSmall"
                android:lineSpacingExtra="1dp"
                android:maxLines="3"
                android:textColor="@color/w_ink" />
        </LinearLayout>
'''
ADD='''<TextView
            android:id="@+id/add"
            android:layout_width="44dp"
            android:layout_height="44dp"
            android:background="@drawable/wbtn"
            android:contentDescription="@string/w_add"
            android:gravity="center"
            android:includeFontPadding="false"
            android:text="+"
            android:textColor="@color/w_bg"
            android:textSize="22sp" />'''
def ring(w, h, extra=''):
    return f'''<ImageView
            android:id="@+id/ring"
            android:layout_width="{w}"
            android:layout_height="{h}"
            android:importantForAccessibility="no"
            {extra}android:scaleType="fitCenter" />'''
bills='''
    <LinearLayout
        android:id="@+id/bills"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="10dp"
        android:orientation="vertical">

        <TextView android:id="@+id/bl" style="@style/WSmall" />
''' + ''.join(f'''
        <LinearLayout
            android:id="@+id/r{i}"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="horizontal"
            android:paddingTop="3dp">

            <TextView
                android:id="@+id/r{i}d"
                style="@style/WRowText"
                android:layout_width="26dp" />

            <TextView
                android:id="@+id/r{i}n"
                style="@style/WRowText"
                android:layout_width="0dp"
                android:layout_weight="1"
                android:ellipsize="end" />

            <TextView
                android:id="@+id/r{i}v"
                style="@style/WRowText"
                android:layout_marginStart="8dp" />
        </LinearLayout>
''' for i in (1,2,3,4,5)) + '    </LinearLayout>\n'
def head(c): return f'''<?xml version="1.0" encoding="utf-8"?>
<!-- {c} -->
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@android:id/background"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/wbg"
    android:orientation="vertical"
    android:padding="12dp">
'''
row=head("Largo (180dp ou mais): anel ao lado do texto, botão + no canto, contas embaixo (até 5). O que aparece e o tamanho do anel são decididos em Widget.plan().")+'''
    <LinearLayout
        android:id="@+id/main"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal">

        '''+ring("wrap_content","wrap_content",'android:layout_gravity="center_vertical"\n            android:layout_marginEnd="10dp"\n            ')+'\n\n'+text_col('android:layout_width="0dp"\n            android:layout_weight="1"','android:layout_gravity="center_vertical"\n            ')+'\n        '+ADD.replace('android:layout_width="44dp"','android:layout_gravity="top"\n            android:layout_width="44dp"')+'\n    </LinearLayout>\n'+bills+'</LinearLayout>\n'
col=head("Estreito (menos de 180dp): linha do topo com anel e botão +, depois o texto. Sem contas.")+'''
    <LinearLayout
        android:id="@+id/main"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical">

        <LinearLayout
            android:id="@+id/top"
            android:layout_width="match_parent"
            android:layout_height="44dp"
            android:orientation="horizontal">

            '''+ring("48dp","43dp")+'''

            <View
                android:layout_width="0dp"
                android:layout_height="1dp"
                android:layout_weight="1" />

            '''+ADD+'''
        </LinearLayout>

'''+text_col('android:layout_width="match_parent"')+'    </LinearLayout>\n</LinearLayout>\n'
tall=head("Alto e médio (180 a 300 dp de largura, 190 dp ou mais de altura): linha do topo com anel grande e botão +, texto e contas (até 5).")+'''
    <LinearLayout
        android:id="@+id/top"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:minHeight="44dp"
        android:orientation="horizontal">

        '''+ring("wrap_content","wrap_content",'android:layout_gravity="center_vertical"\n            ')+'''

        <View
            android:layout_width="0dp"
            android:layout_height="1dp"
            android:layout_weight="1" />

        '''+ADD.replace('android:layout_width="44dp"','android:layout_gravity="top"\n            android:layout_width="44dp"')+'''
    </LinearLayout>

    <LinearLayout
        android:id="@+id/main"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical">

'''+text_col('android:layout_width="match_parent"')+'    </LinearLayout>\n'+bills+'</LinearLayout>\n'
import os
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','main','res','layout')
open(os.path.join(d,'widget_row.xml'),'w').write(row)
open(os.path.join(d,'widget_col.xml'),'w').write(col)
open(os.path.join(d,'widget_tall.xml'),'w').write(tall)
