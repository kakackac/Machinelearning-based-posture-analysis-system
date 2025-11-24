import React, { useEffect, useState } from "react";
import "./Subpage.css";
import "./PhotoManagement.css";
import { supabase } from "../../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function PhotoManagement() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchPhotos = async () => {
    try {
      setLoading(true);
      setError(null);

      // 1. 로그인 유저
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) {
        setError("로그인이 필요합니다.");
        setPhotos([]);
        return;
      }

      // 2. DB에서 해당 유저의 photo_prediction 레코드 조회
      const { data: records, error: fetchError } = await supabase
        .from("photo_prediction")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      if (!records || records.length === 0) {
        setPhotos([]);
        return;
      }
      console.log("photo_prediction records:", records);

      // 3. 각 레코드의 image_path로 Signed URL 생성
      const mapped = await Promise.all(
        records.map(async (rec) => {
          const { data: urlData, error: urlErr } = await supabase.storage
            .from("picture_pose")
            .createSignedUrl(rec.image_path, 60 * 60); // 1시간

          if (urlErr) {
            console.warn(
              "Signed URL 생성 실패, 레코드 스킵:",
              rec.image_path,
              urlErr
            );
            return null; // 이 레코드는 건너뛰기
          }

          return {
            id: rec.id,
            imageUrl: urlData.signedUrl,
            created_at: rec.created_at,
            result: rec.result, // 문자열(JSON) 그대로 보관
            image_path: rec.image_path,
          };
        })
      );
      const validPhotos = mapped.filter((p) => p !== null);
      setPhotos(validPhotos);
    } catch (err) {
      console.error("데이터 로드 오류:", err);
      setError(err.message || "사진 목록을 로드하는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  // 사진 카드 클릭 → photoResult 페이지로 이동
  const handleOpenDetail = (photo) => {
    let analysisResult = null;

    // result 컬럼이 JSON 문자열이라면 파싱
    if (photo.result) {
      try {
        analysisResult = JSON.parse(photo.result);
      } catch (e) {
        console.warn("result JSON 파싱 실패, 문자열 그대로 전달합니다.");
        analysisResult = photo.result;
      }
    }

    navigate("/photo/result", {
      state: {
        previewSrc: photo.imageUrl, // 결과 페이지에서 보여줄 이미지
        analysisResult, // 분석 결과 데이터
        createdAt: photo.created_at, // 촬영/분석 시각
        fromHistory: true, // 히스토리에서 온 것 표시용(선택)
      },
    });
  };

  // 삭제 버튼
  const handleDelete = async (e, photo) => {
    e.stopPropagation(); // 카드 클릭(디테일 이동)과 이벤트 분리

    if (!window.confirm("정말 삭제하시겠습니까?")) return;

    try {
      // 1) Storage 삭제
      const { error: storageErr } = await supabase.storage
        .from("picture_pose")
        .remove([photo.image_path]);

      if (storageErr) throw storageErr;

      // 2) DB 삭제
      const { error: dbErr } = await supabase
        .from("photo_prediction")
        .delete()
        .eq("id", photo.id);

      if (dbErr) throw dbErr;

      // 3) 화면에서 제거
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    } catch (err) {
      console.error("삭제 오류:", err);
      alert(err.message || "사진 삭제 중 오류가 발생했습니다.");
    }
  };

  const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString("ko-KR") : "";

  return (
    <div className="subpage-container">
      <header className="subpage-header">
        <h1>사진 관리</h1>
      </header>

      <div className="subpage-content">
        <p>업로드한 자세 분석 사진과 결과를 관리할 수 있습니다.</p>

        {loading && <p>불러오는 중입니다...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}
        {!loading && !error && photos.length === 0 && (
          <p>저장된 사진이 없습니다.</p>
        )}

        <div className="photo-gallery">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="photo-card"
              onClick={() => handleOpenDetail(photo)}
            >
              <img src={photo.imageUrl} alt="자세 사진" />

              <div className="photo-info">
                <span className="photo-date">
                  {formatDate(photo.created_at)}
                </span>
                <span className="photo-type">
                  {(() => {
                    try {
                      const parsed = JSON.parse(photo.result);
                      return parsed.label_name || "분석 결과";
                    } catch {
                      return "분석 결과";
                    }
                  })()}
                </span>
              </div>

              <button
                className="delete-button"
                onClick={(e) => handleDelete(e, photo)}
              >
                삭제
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
