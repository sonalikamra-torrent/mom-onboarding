import { LightningElement, track, api } from 'lwc';
import getData from '@salesforce/apex/EpicExplorerComponent.getData';

export default class LwcTreeGrid extends LightningElement {

	@api recordId;
	
	@track gridColumns = [
		
		{
			type: 'text',
			fieldName: 'name',
			label: 'Name',
			wrapText: true,
			sortable: true,
			initialWidth: 425,
		},

		{
			label: 'Type',
			fieldName: 'type',
			type: 'text',
			initialWidth: 125,
			cellAttributes: {
				iconName: {fieldName: 'dynamicIcon'},
			},
			
		},

		{
			type: 'text',
			fieldName: 'description',
			label: 'Description',
			wrapText: true
		},
		{
			type: 'text',
			fieldName: 'storypoints',
			label: 'Story Points',
			sortable: true,
			initialWidth: 150,
			
		},
		{
			type: 'text',
			fieldName: 'phase',
			label: 'Planned Phase',
			sortable: true,
			initialWidth: 150,
			
		}

	]

	@track gridData = [];

	connectedCallback(){
		let workItems = [];
		let featureItems = [];
		getData()
		.then(result => {
			result.forEach(epic => {
				let epicName = epic.Name;
				let epicDescription = (epic.Feature_Description__c)?.replace(/(<p>|<\/p>)/g,'').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
				let epicStoryPoints = epic.Sum_of_Related_Work_Item_Sizes__c;
				console.log(epicName);
				if(epic.Features__r != null){
					console.log("Features Loop");
					console.log(epic.Features__r);
					epic.Features__r.forEach( featureItem => {
						if(epic.Work_Items__r != null){
							epic.Work_Items__r.forEach(workItem =>{
								if (featureItem.Id == workItem.Feature__c){
									workItems.push({
										name: workItem.Work_Item_Name__c,
										type : 'Work Item',
										classType : 'slds-badge slds-badge_lightest',
										dynamicIcon : 'utility:task',
										description : (workItem.Description__c)?.replace(/(<p>|<\/p>)/g,'').replace(/&#39;/g,"'").replace(/&quot;/g,'"'),
										storypoints : workItem.Work_Item_Size__c,
										phase : featureItem.Phase_Desired__c
									});
								}
							});
						}
						let json_feature = {
							id : featureItem.Id,
							name : featureItem.Name,
							type : 'Feature',
							classType : 'slds-badge',
							dynamicIcon : 'utility:kanban',
							description : (featureItem.Feature_Description__c)?.replace(/(<p>|<\/p>)/g,'').replace(/&#39;/g,"'").replace(/&quot;/g,'"'),
							storypoints: featureItem.Sum_of_Related_Work_Item_Sizes__c,
							phase : featureItem.Phase_Desired__c
						}
						if (workItems.length > 0 ){
							json_feature._children = workItems;
						}
						
						featureItems.push(json_feature);
						workItems = [];
						
					});
				}
				let json = {
					type : 'Epic',
					classType : 'slds-badge slds-badge_inverse',
					dynamicIcon : 'utility:frozen',
					id : epic.Id,
					name: epicName,
					description : epicDescription,
					storypoints : epicStoryPoints,
					phase : epic.Phase_Desired__c
				};

				if(featureItems.length > 0){
					json._children = featureItems;
				}
				
				this.gridData = [...this.gridData, json];
				featureItems = [];
			});
			
		})
		.catch(error => {
			console.log('An error occurred '+ error);
		});
	}

}