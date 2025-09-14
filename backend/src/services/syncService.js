const Place = require('../models/Place');
const koreanTourismService = require('./koreanTourismService');

class SyncService {
  // 전체 데이터 동기화
  async syncAllPlaces() {
    try {
      console.log('전체 장소 데이터 동기화 시작...');
      
      const contentTypes = ['12', '14', '15', '28', '32', '38', '39'];
      let totalSynced = 0;
      
      for (const contentTypeId of contentTypes) {
        const synced = await this.syncPlacesByType(contentTypeId);
        totalSynced += synced;
        console.log(`${contentTypeId} 타입 동기화 완료: ${synced}개`);
      }
      
      console.log(`전체 동기화 완료: ${totalSynced}개`);
      return totalSynced;
    } catch (error) {
      console.error('전체 동기화 실패:', error);
      throw error;
    }
  }

  // 타입별 장소 동기화
  async syncPlacesByType(contentTypeId, page = 1, limit = 100) {
    try {
      const response = await koreanTourismService.getAreaBasedList({
        contentTypeId,
        page,
        limit
      });
      
      if (!response.items || !response.items.item) {
        return 0;
      }
      
      const places = Array.isArray(response.items.item) 
        ? response.items.item 
        : [response.items.item];
      
      let syncedCount = 0;
      
      for (const placeData of places) {
        try {
          await this.syncPlace(placeData);
          syncedCount++;
        } catch (error) {
          console.error(`장소 동기화 실패 (${placeData.contentid}):`, error);
        }
      }
      
      return syncedCount;
    } catch (error) {
      console.error('타입별 동기화 실패:', error);
      throw error;
    }
  }

  // 개별 장소 동기화
  async syncPlace(placeData) {
    try {
      const existingPlace = await Place.findOne({ contentId: placeData.contentid });
      
      const placeUpdate = {
        contentId: placeData.contentid,
        contentTypeId: placeData.contenttypeid,
        title: placeData.title,
        address: {
          addr1: placeData.addr1,
          addr2: placeData.addr2
        },
        coordinates: {
          mapx: parseFloat(placeData.mapx),
          mapy: parseFloat(placeData.mapy)
        },
        images: {
          firstimage: placeData.firstimage,
          firstimage2: placeData.firstimage2
        },
        contact: {
          tel: placeData.tel,
          homepage: placeData.homepage
        },
        category: {
          cat1: placeData.cat1,
          cat2: placeData.cat2,
          cat3: placeData.cat3
        },
        area: {
          areacode: placeData.areacode,
          sigungucode: placeData.sigungucode
        },
        syncInfo: {
          lastSync: new Date(),
          modifiedtime: placeData.modifiedtime,
          createdtime: placeData.createdtime
        }
      };
      
      // 반려동물 동반여행 정보 추가
      try {
        const petTourData = await koreanTourismService.getDetailPetTour(placeData.contentid);
        if (petTourData) {
          placeUpdate.petTour = {
            acmpyTypeCd: petTourData.acmpyTypeCd,
            acmpyPsblCpam: petTourData.acmpyPsblCpam,
            acmpyNeedMtr: petTourData.acmpyNeedMtr,
            etcAcmpyInfo: petTourData.etcAcmpyInfo,
            relaAcdntRiskMtr: petTourData.relaAcdntRiskMtr,
            relaPosesFclty: petTourData.relaPosesFclty,
            relaFrnshPrdlst: petTourData.relaFrnshPrdlst,
            relaPurcPrdlst: petTourData.relaPurcPrdlst,
            relaRntlPrdlst: petTourData.relaRntlPrdlst
          };
        }
      } catch (error) {
        console.error('반려동물 정보 조회 실패:', error);
      }
      
      if (existingPlace) {
        // 기존 데이터 업데이트
        await Place.findOneAndUpdate(
          { contentId: placeData.contentid },
          placeUpdate,
          { upsert: true, new: true }
        );
      } else {
        // 새 데이터 생성
        const newPlace = new Place(placeUpdate);
        await newPlace.save();
      }
      
    } catch (error) {
      console.error('장소 동기화 실패:', error);
      throw error;
    }
  }

  // 증분 동기화 (수정된 데이터만)
  async incrementalSync() {
    try {
      console.log('증분 동기화 시작...');
      
      // 최근 1일간 수정된 데이터 조회
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().slice(0, 10).replace(/-/g, '');
      
      const contentTypes = ['12', '14', '15', '28', '32', '38', '39'];
      let totalSynced = 0;
      
      for (const contentTypeId of contentTypes) {
        try {
          const response = await koreanTourismService.getAreaBasedList({
            contentTypeId,
            modifiedtime: yesterdayStr,
            limit: 100
          });
          
          if (response.items && response.items.item) {
            const places = Array.isArray(response.items.item) 
              ? response.items.item 
              : [response.items.item];
            
            for (const placeData of places) {
              await this.syncPlace(placeData);
              totalSynced++;
            }
          }
        } catch (error) {
          console.error(`${contentTypeId} 타입 증분 동기화 실패:`, error);
        }
      }
      
      console.log(`증분 동기화 완료: ${totalSynced}개`);
      return totalSynced;
    } catch (error) {
      console.error('증분 동기화 실패:', error);
      throw error;
    }
  }
}

module.exports = new SyncService();
