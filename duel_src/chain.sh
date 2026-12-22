while pgrep -f "fight.py go" >/dev/null; do sleep 3; done
for f in art/*.json; do mv $f jobs/$(basename $f); done
python3 prep.py duel,leap,face,run,fling,arise,horde,cast,counter > prep.log 2>&1
pgrep -f srv.py >/dev/null || nohup python3 srv.py >> srv.log 2>&1 &
